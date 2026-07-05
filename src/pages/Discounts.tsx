import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Percent,
  Tag,
  Edit,
  Trash2,
  X,
  Check,
  Loader2,
  Calendar,
  Hash,
} from 'lucide-react';
import { supabase, Discount } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Discounts() {
  const { user } = useAuth();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchDiscounts();
  }, [user]);

  async function fetchDiscounts() {
    try {
      const { data, error } = await supabase.from('discounts').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setDiscounts(data || []);
    } catch (error) {
      console.error('Error fetching discounts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveDiscount(data: Partial<Discount>) {
    setSaving(true);
    try {
      if (editingDiscount) {
        const { error } = await supabase.from('discounts').update(data).eq('id', editingDiscount.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('discounts').insert({ ...data, user_id: user!.id });
        if (error) throw error;
      }
      setShowCreateModal(false);
      setEditingDiscount(null);
      fetchDiscounts();
    } catch (error) {
      console.error('Error saving discount:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this discount?')) return;
    await supabase.from('discounts').delete().eq('id', id);
    fetchDiscounts();
  }

  async function toggleStatus(id: string, status: 'active' | 'disabled') {
    await supabase.from('discounts').update({ status }).eq('id', id);
    fetchDiscounts();
  }

  const filteredDiscounts = discounts.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (date: string) => new Date(date).toLocaleDateString();

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'badge-success',
      expired: 'badge-error',
      disabled: 'badge-neutral',
    };
    return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>;
  };

  const formatValue = (discount: Discount) => {
    if (discount.discount_type === 'percentage') {
      return `${discount.percentage}% off`;
    }
    return `$${(discount.value_cents || 0) / 100} off`;
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-slate-400">Create and manage promotional codes</p>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Discount
        </button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search discounts..."
            className="input pl-11"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Discount</th>
                <th className="text-left text-sm font-semibold text-slate-300">Value</th>
                <th className="text-left text-sm font-semibold text-slate-300">Redemptions</th>
                <th className="text-left text-sm font-semibold text-slate-300">Valid Until</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" /></td></tr>
              ) : filteredDiscounts.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <Tag className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No discounts found</p>
                  <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">Create your first discount</button>
                </td></tr>
              ) : (
                filteredDiscounts.map((discount) => (
                  <tr key={discount.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-primary-500/20 text-primary-400">
                          <Tag className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{discount.name}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Hash className="w-3 h-3" />
                            {discount.code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-200">{formatValue(discount)}</p>
                      <p className="text-xs text-slate-500 capitalize">{discount.discount_type}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-white">{discount.redemption_count}</p>
                      {discount.max_redemptions && (
                        <p className="text-xs text-slate-500">/ {discount.max_redemptions}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Calendar className="w-4 h-4" />
                        {discount.valid_until ? formatDate(discount.valid_until) : 'No expiry'}
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(discount.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleStatus(discount.id, discount.status === 'active' ? 'disabled' : 'active')}
                          className="p-2 rounded-lg text-slate-400 hover:text-warning-400 hover:bg-slate-700/50 transition-colors"
                          title={discount.status === 'active' ? 'Disable' : 'Enable'}
                        >
                          {discount.status === 'active' ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setEditingDiscount(discount)}
                          className="p-2 rounded-lg text-slate-400 hover:text-primary-400 hover:bg-slate-700/50 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(discount.id)}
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

      {(showCreateModal || editingDiscount) && (
        <div className="modal-overlay flex items-center justify-center p-4" onClick={() => { setShowCreateModal(false); setEditingDiscount(null); }}>
          <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{editingDiscount ? 'Edit Discount' : 'New Discount'}</h2>
              <button onClick={() => { setShowCreateModal(false); setEditingDiscount(null); }} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const formData = new FormData(form);
              const type = formData.get('discount_type') as 'percentage' | 'fixed';
              handleSaveDiscount({
                code: formData.get('code') as string,
                name: formData.get('name') as string,
                description: formData.get('description') as string || null,
                discount_type: type,
                percentage: type === 'percentage' ? parseFloat(formData.get('percentage') as string) : null,
                value_cents: type === 'fixed' ? Math.round(parseFloat(formData.get('value') as string) * 100) : null,
                max_redemptions: parseInt(formData.get('max_redemptions') as string) || null,
                valid_until: formData.get('valid_until') as string || null,
                applies_to: formData.get('applies_to') as any,
                status: 'active',
              });
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Name <span className="text-error-400">*</span></label>
                  <input name="name" type="text" className="input" placeholder="Summer Sale" required defaultValue={editingDiscount?.name || ''} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Code <span className="text-error-400">*</span></label>
                  <input name="code" type="text" className="input font-mono uppercase" placeholder="SUMMER20" required defaultValue={editingDiscount?.code || ''} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                <input name="description" type="text" className="input" placeholder="20% off summer promotion" defaultValue={editingDiscount?.description || ''} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Type</label>
                  <select name="discount_type" className="input" defaultValue={editingDiscount?.discount_type || 'percentage'}>
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Value <span className="text-error-400">*</span></label>
                  <input name={editingDiscount?.discount_type === 'fixed' ? 'value' : 'percentage'} type="number" className="input" step="0.01" required placeholder={editingDiscount?.discount_type === 'fixed' ? '0.00' : '0'} defaultValue={editingDiscount?.discount_type === 'percentage' ? editingDiscount.percentage || '' : editingDiscount?.value_cents ? editingDiscount.value_cents / 100 : ''} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Max Redemptions</label>
                  <input name="max_redemptions" type="number" className="input" placeholder="Unlimited" defaultValue={editingDiscount?.max_redemptions || ''} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Valid Until</label>
                  <input name="valid_until" type="datetime-local" className="input" defaultValue={editingDiscount?.valid_until?.slice(0, 16) || ''} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Applies To</label>
                  <select name="applies_to" className="input" defaultValue={editingDiscount?.applies_to || 'all'}>
                    <option value="all">All</option>
                    <option value="products">Products Only</option>
                    <option value="plans">Plans Only</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => { setShowCreateModal(false); setEditingDiscount(null); }} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" />Save</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
