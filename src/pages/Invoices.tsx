import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  FileText,
  Send,
  Download,
  Eye,
  Edit,
  Trash2,
  X,
  Check,
  Loader2,
  DollarSign,
  Calendar,
  Copy,
  MoreHorizontal,
} from 'lucide-react';
import { supabase, Invoice, Customer, InvoiceItem } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Invoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<(Invoice & { customer?: Customer })[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchInvoices();
      fetchCustomers();
    }
  }, [user, statusFilter]);

  async function fetchInvoices() {
    try {
      let query = supabase
        .from('invoices')
        .select('*, customer:customers(*)')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setInvoices(data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCustomers() {
    try {
      const { data, error } = await supabase.from('customers').select('*').eq('status', 'active');
      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  }

  async function handleSaveInvoice(data: {
    customer_id: string;
    issue_date: string;
    due_date: string;
    items: { description: string; quantity: number; unit_price_cents: number }[];
    notes?: string;
  }) {
    setSaving(true);
    try {
      const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unit_price_cents, 0);
      const total = subtotal;

      if (editingInvoice) {
        const { error: invoiceError } = await supabase
          .from('invoices')
          .update({
            customer_id: data.customer_id,
            issue_date: data.issue_date,
            due_date: data.due_date,
            subtotal_cents: subtotal,
            total_cents: total,
            notes: data.notes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingInvoice.id);
        if (invoiceError) throw invoiceError;

        await supabase.from('invoice_items').delete().eq('invoice_id', editingInvoice.id);
        const { error: itemsError } = await supabase.from('invoice_items').insert(
          data.items.map((item) => ({
            invoice_id: editingInvoice.id,
            description: item.description,
            quantity: item.quantity,
            unit_price_cents: item.unit_price_cents,
            amount_cents: item.quantity * item.unit_price_cents,
          }))
        );
        if (itemsError) throw itemsError;
      } else {
        const { data: invoice, error: invoiceError } = await supabase
          .from('invoices')
          .insert({
            user_id: user!.id,
            customer_id: data.customer_id,
            issue_date: data.issue_date,
            due_date: data.due_date,
            subtotal_cents: subtotal,
            total_cents: total,
            notes: data.notes,
            status: 'draft',
          })
          .select()
          .single();
        if (invoiceError) throw invoiceError;

        const { error: itemsError } = await supabase.from('invoice_items').insert(
          data.items.map((item) => ({
            invoice_id: invoice.id,
            description: item.description,
            quantity: item.quantity,
            unit_price_cents: item.unit_price_cents,
            amount_cents: item.quantity * item.unit_price_cents,
          }))
        );
        if (itemsError) throw itemsError;
      }

      setShowCreateModal(false);
      setEditingInvoice(null);
      fetchInvoices();
    } catch (error) {
      console.error('Error saving invoice:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteInvoice(id: string) {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await supabase.from('invoice_items').delete().eq('invoice_id', id);
      const { error } = await supabase.from('invoices').delete().eq('id', id);
      if (error) throw error;
      fetchInvoices();
    } catch (error) {
      console.error('Error deleting invoice:', error);
    }
  }

  async function handleSendInvoice(invoice: Invoice) {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .eq('id', invoice.id);
      if (error) throw error;
      fetchInvoices();
    } catch (error) {
      console.error('Error sending invoice:', error);
    }
  }

  async function handleMarkAsPaid(invoice: Invoice) {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', invoice.id);
      if (error) throw error;

      await supabase.from('payments').insert({
        user_id: user!.id,
        invoice_id: invoice.id,
        customer_id: invoice.customer_id,
        amount_cents: invoice.total_cents,
        currency: invoice.currency,
        payment_method: 'other',
        status: 'succeeded',
        processed_at: new Date().toISOString(),
      });

      fetchInvoices();
    } catch (error) {
      console.error('Error marking invoice as paid:', error);
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'badge-neutral',
      sent: 'badge-warning',
      paid: 'badge-success',
      void: 'badge-error',
      uncollectible: 'badge-error',
    };
    return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>;
  };

  const formatCurrency = (cents: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(cents / 100);
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customer?.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customer?.contact_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">Manage and track your invoices</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Total Outstanding</p>
          <p className="text-2xl font-bold text-white mt-1">
            {formatCurrency(invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + i.total_cents, 0))}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Draft</p>
          <p className="text-2xl font-bold text-slate-300 mt-1">{invoices.filter((i) => i.status === 'draft').length}</p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Overdue</p>
          <p className="text-2xl font-bold text-error-400 mt-1">
            {invoices.filter((i) => i.status === 'sent' && new Date(i.due_date) < new Date()).length}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Paid This Month</p>
          <p className="text-2xl font-bold text-success-400 mt-1">
            {formatCurrency(
              invoices
                .filter((i) => i.status === 'paid' && new Date(i.paid_at!).getMonth() === new Date().getMonth())
                .reduce((s, i) => s + i.total_cents, 0)
            )}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by invoice number or customer..."
              className="input pl-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="input w-40"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="void">Void</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Invoice</th>
                <th className="text-left text-sm font-semibold text-slate-300">Customer</th>
                <th className="text-left text-sm font-semibold text-slate-300">Amount</th>
                <th className="text-left text-sm font-semibold text-slate-300">Due Date</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <p className="text-slate-400">No invoices found</p>
                    <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">
                      Create your first invoice
                    </button>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-white">{invoice.invoice_number}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(invoice.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-200">
                        {invoice.customer?.company_name || invoice.customer?.contact_name || 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{formatCurrency(invoice.total_cents, invoice.currency)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className={`text-sm ${new Date(invoice.due_date) < new Date() && invoice.status !== 'paid' ? 'text-error-400' : 'text-slate-400'}`}>
                        {new Date(invoice.due_date).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(invoice.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingInvoice(invoice)}
                          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {invoice.status === 'draft' && (
                          <>
                            <button
                              onClick={() => setEditingInvoice(invoice)}
                              className="p-2 rounded-lg text-slate-400 hover:text-primary-400 hover:bg-slate-700/50 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleSendInvoice(invoice)}
                              className="p-2 rounded-lg text-slate-400 hover:text-success-400 hover:bg-slate-700/50 transition-colors"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {invoice.status === 'sent' && (
                          <button
                            onClick={() => handleMarkAsPaid(invoice)}
                            className="p-2 rounded-lg text-slate-400 hover:text-success-400 hover:bg-slate-700/50 transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteInvoice(invoice.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingInvoice) && (
        <InvoiceModal
          invoice={editingInvoice}
          customers={customers}
          onClose={() => {
            setShowCreateModal(false);
            setEditingInvoice(null);
          }}
          onSave={handleSaveInvoice}
          saving={saving}
        />
      )}

      {/* View Modal */}
      {viewingInvoice && (
        <InvoiceViewModal
          invoice={viewingInvoice}
          onClose={() => setViewingInvoice(null)}
          onMarkPaid={() => {
            handleMarkAsPaid(viewingInvoice);
            setViewingInvoice(null);
          }}
          onSend={() => {
            handleSendInvoice(viewingInvoice);
            setViewingInvoice(null);
          }}
        />
      )}
    </div>
  );
}

function InvoiceModal({
  invoice,
  customers,
  onClose,
  onSave,
  saving,
}: {
  invoice: Invoice | null;
  customers: Customer[];
  onClose: () => void;
  onSave: (data: {
    customer_id: string;
    issue_date: string;
    due_date: string;
    items: { description: string; quantity: number; unit_price_cents: number }[];
    notes?: string;
  }) => void;
  saving: boolean;
}) {
  const [formData, setFormData] = useState({
    customer_id: invoice?.customer_id || '',
    issue_date: invoice?.issue_date || new Date().toISOString().split('T')[0],
    due_date: invoice?.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, unit_price_cents: 0 }],
    notes: invoice?.notes || '',
  });

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unit_price_cents: 0 }],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const subtotal = formData.items.reduce((sum, item) => sum + item.quantity * item.unit_price_cents, 0);

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content max-w-2xl max-h-[90vh] overflow-y-auto slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">
            {invoice ? 'Edit Invoice' : 'New Invoice'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Customer <span className="text-error-400">*</span>
              </label>
              <select
                className="input"
                required
                value={formData.customer_id}
                onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.company_name || customer.contact_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Issue Date</label>
              <input
                type="date"
                className="input"
                value={formData.issue_date}
                onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Due Date</label>
            <input
              type="date"
              className="input"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-slate-300">Line Items</label>
              <button type="button" onClick={addItem} className="text-sm text-primary-400 hover:text-primary-300">
                + Add Item
              </button>
            </div>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-3 items-end">
                  <div className="col-span-5">
                    <input
                      type="text"
                      placeholder="Description"
                      className="input"
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Qty"
                      className="input"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="col-span-3">
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="number"
                        placeholder="0.00"
                        className="input pl-9"
                        min="0"
                        step="0.01"
                        value={item.unit_price_cents / 100}
                        onChange={(e) => updateItem(index, 'unit_price_cents', Math.round(parseFloat(e.target.value) * 100) || 0)}
                      />
                    </div>
                  </div>
                  <div className="col-span-1">
                    <p className="text-sm text-slate-300">
                      {(item.quantity * item.unit_price_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </p>
                  </div>
                  <div className="col-span-1">
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-end">
            <div className="glass-card-subtle p-4 min-w-[200px]">
              <div className="flex justify-between text-sm text-slate-400 mb-2">
                <span>Subtotal</span>
                <span>{(subtotal / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-white">
                <span>Total</span>
                <span>{(subtotal / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Notes</label>
            <textarea
              className="input min-h-[80px] resize-none"
              placeholder="Notes visible to customer..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {invoice ? 'Update Invoice' : 'Create Invoice'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InvoiceViewModal({
  invoice,
  onClose,
  onMarkPaid,
  onSend,
}: {
  invoice: Invoice & { customer?: Customer };
  onClose: () => void;
  onMarkPaid: () => void;
  onSend: () => void;
}) {
  const [items, setItems] = useState<InvoiceItem[]>([]);

  useEffect(() => {
    fetchItems();
  }, [invoice.id]);

  async function fetchItems() {
    const { data } = await supabase.from('invoice_items').select('*').eq('invoice_id', invoice.id);
    setItems(data || []);
  }

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: invoice.currency,
    }).format(cents / 100);
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content max-w-2xl max-h-[90vh] overflow-y-auto slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Invoice {invoice.invoice_number}</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Status and Actions */}
          <div className="flex items-center justify-between">
            <div>
              <span className={`badge ${invoice.status === 'paid' ? 'badge-success' : invoice.status === 'sent' ? 'badge-warning' : 'badge-neutral'}`}>
                {invoice.status}
              </span>
            </div>
            <div className="flex gap-2">
              {invoice.status === 'draft' && (
                <button onClick={onSend} className="btn-primary">
                  <Send className="w-4 h-4" />
                  Send
                </button>
              )}
              {invoice.status === 'sent' && (
                <button onClick={onMarkPaid} className="btn-primary">
                  <Check className="w-4 h-4" />
                  Mark as Paid
                </button>
              )}
            </div>
          </div>

          {/* Customer Info */}
          <div className="glass-card-subtle p-4">
            <p className="text-xs text-slate-500 mb-1">Bill To</p>
            <p className="font-medium text-white">{invoice.customer?.company_name || invoice.customer?.contact_name}</p>
            <p className="text-sm text-slate-400">{invoice.customer?.email}</p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Issue Date</p>
              <p className="text-sm text-white">{new Date(invoice.issue_date).toLocaleDateString()}</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Due Date</p>
              <p className={`text-sm ${new Date(invoice.due_date) < new Date() && invoice.status !== 'paid' ? 'text-error-400' : 'text-white'}`}>
                {new Date(invoice.due_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="glass-card-subtle overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left text-xs font-semibold text-slate-400 p-3">Description</th>
                  <th className="text-right text-xs font-semibold text-slate-400 p-3">Qty</th>
                  <th className="text-right text-xs font-semibold text-slate-400 p-3">Price</th>
                  <th className="text-right text-xs font-semibold text-slate-400 p-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-700/50">
                    <td className="p-3 text-sm text-white">{item.description}</td>
                    <td className="p-3 text-sm text-slate-300 text-right">{item.quantity}</td>
                    <td className="p-3 text-sm text-slate-300 text-right">{formatCurrency(item.unit_price_cents)}</td>
                    <td className="p-3 text-sm text-white text-right font-medium">{formatCurrency(item.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="flex justify-end">
            <div className="glass-card-subtle p-4 min-w-[200px]">
              <div className="flex justify-between text-sm text-slate-400 mb-2">
                <span>Subtotal</span>
                <span>{formatCurrency(invoice.subtotal_cents)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-white">
                <span>Total</span>
                <span>{formatCurrency(invoice.total_cents)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Notes</p>
              <p className="text-sm text-slate-300">{invoice.notes}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
