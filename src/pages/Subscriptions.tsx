import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  RefreshCw,
  Pause,
  Play,
  XCircle,
  Edit,
  Trash2,
  Eye,
  X,
  Check,
  Loader2,
  Calendar,
  CreditCard,
  Clock,
  User,
} from 'lucide-react';
import { supabase, Subscription, Customer, Plan, Product } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Subscriptions() {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<(Subscription & { customer?: Customer; plan?: Plan })[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plans, setPlans] = useState<(Plan & { product?: Product })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewingSubscription, setViewingSubscription] = useState<Subscription | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, statusFilter]);

  async function fetchData() {
    try {
      const [subsRes, customersRes, plansRes] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('*, customer:customers(*), plan:plans(*, product:products(*))')
          .order('created_at', { ascending: false }),
        supabase.from('customers').select('*').eq('status', 'active'),
        supabase.from('plans').select('*, product:products(*)').eq('status', 'active'),
      ]);

      if (statusFilter !== 'all') {
        subsRes.data = subsRes.data?.filter((s: Subscription) => s.status === statusFilter);
      }

      setSubscriptions(subsRes.data || []);
      setCustomers(customersRes.data || []);
      setPlans(plansRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateSubscription(data: {
    customer_id: string;
    plan_id: string;
    trial_days?: number;
  }) {
    setSaving(true);
    try {
      const plan = plans.find((p) => p.id === data.plan_id);
      let currentPeriodEnd = new Date();

      if (plan?.interval === 'month') {
        currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + (plan.interval_count || 1));
      } else if (plan?.interval === 'year') {
        currentPeriodEnd.setFullYear(currentPeriodEnd.getFullYear() + (plan.interval_count || 1));
      }

      const { error } = await supabase.from('subscriptions').insert({
        user_id: user!.id,
        customer_id: data.customer_id,
        plan_id: data.plan_id,
        status: data.trial_days ? 'trialing' : 'active',
        current_period_start: new Date().toISOString(),
        current_period_end: currentPeriodEnd.toISOString(),
        trial_start: data.trial_days ? new Date().toISOString() : null,
        trial_end: data.trial_days
          ? new Date(Date.now() + data.trial_days * 24 * 60 * 60 * 1000).toISOString()
          : null,
      });

      if (error) throw error;
      setShowCreateModal(false);
      fetchData();
    } catch (error) {
      console.error('Error creating subscription:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateStatus(id: string, status: string) {
    try {
      const updateData: Partial<Subscription> = { status };
      if (status === 'canceled') {
        updateData.canceled_at = new Date().toISOString();
      }
      await supabase.from('subscriptions').update(updateData).eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Error updating subscription:', error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this subscription?')) return;
    try {
      await supabase.from('subscriptions').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error('Error deleting subscription:', error);
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'badge-success',
      trialing: 'badge-primary',
      past_due: 'badge-warning',
      canceled: 'badge-neutral',
      paused: 'badge-warning',
      expired: 'badge-error',
    };
    return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status.replace('_', ' ')}</span>;
  };

  const formatCurrency = (cents: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(cents / 100);
  };

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const customerName = sub.customer?.company_name || sub.customer?.contact_name || '';
    const planName = sub.plan?.name || '';
    return (
      customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      planName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.subscription_code.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getMRR = () => {
    return subscriptions.reduce((total, sub) => {
      if (sub.status === 'active' && sub.plan) {
        const price = sub.plan.price_cents / 100;
        if (sub.plan.interval === 'month') {
          return total + price;
        } else if (sub.plan.interval === 'year') {
          return total + price / 12;
        }
      }
      return total;
    }, 0);
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">Manage recurring subscriptions</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          New Subscription
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Monthly Recurring Revenue</p>
          <p className="text-2xl font-bold text-white mt-1">{formatCurrency(getMRR() * 100)}</p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Active</p>
          <p className="text-2xl font-bold text-success-400 mt-1">
            {subscriptions.filter((s) => s.status === 'active').length}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Trialing</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">
            {subscriptions.filter((s) => s.status === 'trialing').length}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Past Due</p>
          <p className="text-2xl font-bold text-warning-400 mt-1">
            {subscriptions.filter((s) => s.status === 'past_due').length}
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
              placeholder="Search subscriptions..."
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
            <option value="active">Active</option>
            <option value="trialing">Trialing</option>
            <option value="past_due">Past Due</option>
            <option value="canceled">Canceled</option>
            <option value="paused">Paused</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Subscription</th>
                <th className="text-left text-sm font-semibold text-slate-300">Customer</th>
                <th className="text-left text-sm font-semibold text-slate-300">Plan</th>
                <th className="text-left text-sm font-semibold text-slate-300">Amount</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-left text-sm font-semibold text-slate-300">Next Billing</th>
                <th className="text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : filteredSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <p className="text-slate-400">No subscriptions found</p>
                    <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">
                      Create your first subscription
                    </button>
                  </td>
                </tr>
              ) : (
                filteredSubscriptions.map((sub) => (
                  <tr key={sub.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-white">{sub.subscription_code}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(sub.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-200">
                        {sub.customer?.company_name || sub.customer?.contact_name || 'N/A'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-white">{sub.plan?.name}</p>
                        <p className="text-xs text-slate-500">
                          {sub.plan?.interval === 'month'
                            ? 'Monthly'
                            : sub.plan?.interval === 'year'
                            ? 'Annual'
                            : 'One-time'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">
                        {formatCurrency(sub.plan?.price_cents || 0)}
                        <span className="text-slate-500 text-sm">
                          /{sub.plan?.interval === 'month' ? 'mo' : sub.plan?.interval === 'year' ? 'yr' : ''}
                        </span>
                      </p>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(sub.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Calendar className="w-4 h-4" />
                        {sub.current_period_end
                          ? new Date(sub.current_period_end).toLocaleDateString()
                          : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingSubscription(sub)}
                          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {sub.status === 'active' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(sub.id, 'paused')}
                              className="p-2 rounded-lg text-slate-400 hover:text-warning-400 hover:bg-slate-700/50 transition-colors"
                              title="Pause"
                            >
                              <Pause className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(sub.id, 'canceled')}
                              className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors"
                              title="Cancel"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {sub.status === 'paused' && (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'active')}
                            className="p-2 rounded-lg text-slate-400 hover:text-success-400 hover:bg-slate-700/50 transition-colors"
                            title="Resume"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(sub.id)}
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

      {/* Create Modal */}
      {showCreateModal && (
        <SubscriptionModal
          customers={customers}
          plans={plans}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateSubscription}
          saving={saving}
        />
      )}

      {/* View Modal */}
      {viewingSubscription && (
        <SubscriptionViewModal
          subscription={viewingSubscription}
          onClose={() => setViewingSubscription(null)}
        />
      )}
    </div>
  );
}

function SubscriptionModal({
  customers,
  plans,
  onClose,
  onSave,
  saving,
}: {
  customers: Customer[];
  plans: (Plan & { product?: Product })[];
  onClose: () => void;
  onSave: (data: { customer_id: string; plan_id: string; trial_days?: number }) => void;
  saving: boolean;
}) {
  const [formData, setFormData] = useState({
    customer_id: '',
    plan_id: '',
    trial_days: 0,
  });

  const selectedPlan = plans.find((p) => p.id === formData.plan_id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content max-w-lg slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">New Subscription</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Plan <span className="text-error-400">*</span>
            </label>
            <select
              className="input"
              required
              value={formData.plan_id}
              onChange={(e) => setFormData({ ...formData, plan_id: e.target.value })}
            >
              <option value="">Select a plan</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} - {(plan.price_cents / 100).toLocaleString('en-US', { style: 'currency', currency: plan.currency })}
                  /{plan.interval === 'month' ? 'mo' : plan.interval === 'year' ? 'yr' : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedPlan && (
            <div className="glass-card-subtle p-4">
              <p className="text-sm font-medium text-white mb-2">{selectedPlan.name}</p>
              {selectedPlan.description && (
                <p className="text-xs text-slate-400 mb-3">{selectedPlan.description}</p>
              )}
              {Array.isArray(selectedPlan.features) && selectedPlan.features.length > 0 && (
                <ul className="space-y-1">
                  {selectedPlan.features.map((feature: string, i: number) => (
                    <li key={i} className="text-xs text-slate-300 flex items-center gap-2">
                      <Check className="w-3 h-3 text-success-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Trial Period (days)</label>
            <input
              type="number"
              className="input"
              min="0"
              value={formData.trial_days}
              onChange={(e) => setFormData({ ...formData, trial_days: parseInt(e.target.value) || 0 })}
            />
            <p className="text-xs text-slate-500 mt-1">Set to 0 for no trial period</p>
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
                  Create Subscription
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubscriptionViewModal({
  subscription,
  onClose,
}: {
  subscription: Subscription & { customer?: Customer; plan?: Plan };
  onClose: () => void;
}) {
  const formatCurrency = (cents: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(cents / 100);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'badge-success',
      trialing: 'badge-primary',
      past_due: 'badge-warning',
      canceled: 'badge-neutral',
      paused: 'badge-warning',
      expired: 'badge-error',
    };
    return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content max-w-lg slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Subscription Details</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Subscription Code</p>
              <p className="font-medium text-white">{subscription.subscription_code}</p>
            </div>
            {getStatusBadge(subscription.status)}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Customer</p>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                <p className="text-sm font-medium text-white">
                  {subscription.customer?.company_name || subscription.customer?.contact_name}
                </p>
              </div>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Plan</p>
              <p className="text-sm font-medium text-white">{subscription.plan?.name}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Amount</p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(subscription.plan?.price_cents || 0)}
                <span className="text-slate-500 text-sm">
                  /{subscription.plan?.interval === 'month' ? 'mo' : subscription.plan?.interval === 'year' ? 'yr' : ''}
                </span>
              </p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Next Billing</p>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <p className="text-sm text-white">
                  {subscription.current_period_end
                    ? new Date(subscription.current_period_end).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {subscription.trial_start && (
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-2">Trial Period</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary-400" />
                  <span className="text-sm text-slate-300">
                    {new Date(subscription.trial_start).toLocaleDateString()} -{' '}
                    {subscription.trial_end ? new Date(subscription.trial_end).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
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
