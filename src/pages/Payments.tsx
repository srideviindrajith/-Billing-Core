import { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  Eye,
  DollarSign,
  CreditCard,
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { supabase, Payment, Customer, Invoice } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Payments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<(Payment & { customer?: Customer; invoice?: Invoice })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      fetchPayments();
    }
  }, [user, statusFilter, methodFilter]);

  async function fetchPayments() {
    try {
      let query = supabase
        .from('payments')
        .select('*, customer:customers(*), invoice:invoices(*)')
        .order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      let filtered = data || [];
      if (statusFilter !== 'all') {
        filtered = filtered.filter((p: Payment) => p.status === statusFilter);
      }
      if (methodFilter !== 'all') {
        filtered = filtered.filter((p: Payment) => p.payment_method === methodFilter);
      }

      setPayments(filtered);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle className="w-4 h-4 text-success-400" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-error-400" />;
      case 'refunded':
        return <RefreshCw className="w-4 h-4 text-warning-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      succeeded: 'badge-success',
      pending: 'badge-warning',
      failed: 'badge-error',
      refunded: 'badge-neutral',
    };
    return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>;
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'bank_transfer':
        return <Wallet className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (cents: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(cents / 100);
  };

  const filteredPayments = payments.filter((payment) => {
    const customerName = payment.customer?.company_name || payment.customer?.contact_name || '';
    return (
      customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.payment_code.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const totalSucceeded = payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount_cents, 0);

  const totalPending = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount_cents, 0);

  const totalFailed = payments
    .filter((p) => p.status === 'failed')
    .reduce((sum, p) => sum + p.amount_cents, 0);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">Track all payment transactions</p>
        </div>
        <button className="btn-secondary">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Processed</p>
              <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalSucceeded)}</p>
            </div>
            <div className="p-3 rounded-xl bg-success-500/20 text-success-400">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Pending</p>
              <p className="text-2xl font-bold text-warning-400 mt-1">{formatCurrency(totalPending)}</p>
            </div>
            <div className="p-3 rounded-xl bg-warning-500/20 text-warning-400">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Failed</p>
              <p className="text-2xl font-bold text-error-400 mt-1">{formatCurrency(totalFailed)}</p>
            </div>
            <div className="p-3 rounded-xl bg-error-500/20 text-error-400">
              <XCircle className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Transactions</p>
              <p className="text-2xl font-bold text-white mt-1">{payments.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-primary-500/20 text-primary-400">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search payments..."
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
            <option value="succeeded">Succeeded</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            className="input w-40"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="card">Card</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Payment</th>
                <th className="text-left text-sm font-semibold text-slate-300">Customer</th>
                <th className="text-left text-sm font-semibold text-slate-300">Method</th>
                <th className="text-left text-sm font-semibold text-slate-300">Amount</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-left text-sm font-semibold text-slate-300">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="spinner w-6 h-6 mx-auto"></div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <p className="text-slate-400">No payments found</p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-white">{payment.payment_code}</p>
                          {payment.invoice && (
                            <p className="text-xs text-slate-500">Invoice: {payment.invoice.invoice_number}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-200">
                        {payment.customer?.company_name || payment.customer?.contact_name || 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-slate-800 text-slate-400">
                          {getMethodIcon(payment.payment_method)}
                        </div>
                        <span className="text-sm text-slate-300 capitalize">
                          {payment.payment_method.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{formatCurrency(payment.amount_cents, payment.currency)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(payment.status)}
                        {getStatusBadge(payment.status)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-400">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
