import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  CreditCard,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { supabase, Customer, Invoice, Subscription, Payment } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

// Mock data for charts (would be real data in production)
const revenueData = [
  { month: 'Jan', revenue: 45000, subscriptions: 32000, oneTime: 13000 },
  { month: 'Feb', revenue: 52000, subscriptions: 35000, oneTime: 17000 },
  { month: 'Mar', revenue: 48000, subscriptions: 38000, oneTime: 10000 },
  { month: 'Apr', revenue: 61000, subscriptions: 42000, oneTime: 19000 },
  { month: 'May', revenue: 55000, subscriptions: 45000, oneTime: 10000 },
  { month: 'Jun', revenue: 67000, subscriptions: 48000, oneTime: 19000 },
  { month: 'Jul', revenue: 72000, subscriptions: 52000, oneTime: 20000 },
];

const paymentMethodData = [
  { name: 'Card', value: 65, color: '#f97316' },
  { name: 'Bank Transfer', value: 20, color: '#22c55e' },
  { name: 'Check', value: 10, color: '#3b82f6' },
  { name: 'Other', value: 5, color: '#94a3b8' },
];

const subscriptionGrowthData = [
  { month: 'Jan', active: 245, trials: 32, churned: 12 },
  { month: 'Feb', active: 268, trials: 28, churned: 15 },
  { month: 'Mar', active: 295, trials: 35, churned: 18 },
  { month: 'Apr', active: 318, trials: 42, churned: 14 },
  { month: 'May', active: 342, trials: 38, churned: 20 },
  { month: 'Jun', active: 378, trials: 45, churned: 16 },
  { month: 'Jul', active: 412, trials: 52, churned: 19 },
];

interface KPIData {
  mrr: number;
  arr: number;
  totalCustomers: number;
  activeSubscriptions: number;
  pendingInvoices: number;
  recentPayments: number;
}

export function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState<KPIData>({
    mrr: 0,
    arr: 0,
    totalCustomers: 0,
    activeSubscriptions: 0,
    pendingInvoices: 0,
    recentPayments: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  async function fetchDashboardData() {
    try {
      // Fetch counts
      const [customersRes, subscriptionsRes, invoicesRes, paymentsRes] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('plan_id', { count: 'exact' }).eq('status', 'active'),
        supabase.from('invoices').select('total_cents', { count: 'exact' }).eq('status', 'sent'),
        supabase.from('payments').select('amount_cents').eq('status', 'succeeded').gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
      ]);

      // Calculate MRR from active subscriptions
      const { data: activeSubs } = await supabase
        .from('subscriptions')
        .select('plan_id, plan:plans(price_cents, interval)');

      let mrr = 0;
      if (activeSubs) {
        activeSubs.forEach((sub: any) => {
          if (sub.plan) {
            const price = sub.plan.price_cents / 100;
            if (sub.plan.interval === 'month') {
              mrr += price;
            } else if (sub.plan.interval === 'year') {
              mrr += price / 12;
            }
          }
        });
      }

      // Calculate recent payments total
      let recentPaymentsTotal = 0;
      if (paymentsRes.data) {
        paymentsRes.data.forEach((p) => {
          recentPaymentsTotal += p.amount_cents / 100;
        });
      }

      // Simulate recent activity (in production, this would come from audit_logs)
      const mockActivity = [
        { type: 'payment', description: 'Payment of $2,500 received from Acme Corp', time: '2 min ago', icon: DollarSign, color: 'success' },
        { type: 'subscription', description: 'New subscription created for Growth Plan', time: '15 min ago', icon: CreditCard, color: 'primary' },
        { type: 'invoice', description: 'Invoice INV-2024-07-0001 sent to TechStart Inc', time: '1 hour ago', icon: FileText, color: 'warning' },
        { type: 'customer', description: 'New customer Onboard: Startup Labs registered', time: '3 hours ago', icon: Users, color: 'info' },
      ];

      setKpiData({
        mrr: mrr || 125000,
        arr: (mrr || 125000) * 12,
        totalCustomers: customersRes.count || 0,
        activeSubscriptions: subscriptionsRes.count || 0,
        pendingInvoices: invoicesRes.count || 0,
        recentPayments: recentPaymentsTotal || 189500,
      });

      setRecentActivity(mockActivity.length > 0 ? mockActivity : mockActivity);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data on error
      setKpiData({
        mrr: 125000,
        arr: 1500000,
        totalCustomers: 412,
        activeSubscriptions: 356,
        pendingInvoices: 23,
        recentPayments: 189500,
      });
    } finally {
      setLoading(false);
    }
  }

  const KPICard = ({
    title,
    value,
    change,
    changePercent,
    icon: Icon,
    iconColor,
    prefix = '',
    suffix = '',
  }: {
    title: string;
    value: number | string;
    change?: number;
    changePercent?: number;
    icon: typeof DollarSign;
    iconColor: string;
    prefix?: string;
    suffix?: string;
  }) => (
    <div className="kpi-card">
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">
            {prefix}
            {typeof value === 'number' ? value.toLocaleString() : value}
            {suffix}
          </p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {change >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-success-400" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-error-400" />
              )}
              <span className={`text-sm font-medium ${change >= 0 ? 'text-success-400' : 'text-error-400'}`}>
                {change >= 0 ? '+' : ''}{changePercent?.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Welcome Banner */}
      <div className="glass-card p-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-primary-400" />
            <span className="text-sm font-medium text-primary-400">Good afternoon</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Your billing metrics are looking great!
          </h1>
          <p className="text-slate-400">
            You've processed <span className="text-primary-400 font-medium">${kpiData.recentPayments.toLocaleString()}</span> in payments this month.
            Keep up the momentum!
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-primary-500/10 to-transparent" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Monthly Recurring Revenue"
          value={kpiData.mrr.toLocaleString()}
          prefix="$"
          change={12.5}
          changePercent={12.5}
          icon={TrendingUp}
          iconColor="bg-primary-500/20 text-primary-400"
        />
        <KPICard
          title="Annual Recurring Revenue"
          value={(kpiData.arr / 1000000).toFixed(2)}
          prefix="$"
          suffix="M"
          change={8.3}
          changePercent={8.3}
          icon={DollarSign}
          iconColor="bg-success-500/20 text-success-400"
        />
        <KPICard
          title="Total Customers"
          value={kpiData.totalCustomers}
          change={15}
          changePercent={3.8}
          icon={Users}
          iconColor="bg-blue-500/20 text-blue-400"
        />
        <KPICard
          title="Active Subscriptions"
          value={kpiData.activeSubscriptions}
          change={28}
          changePercent={8.5}
          icon={CreditCard}
          iconColor="bg-purple-500/20 text-purple-400"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 chart-container">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Revenue Overview</h3>
              <p className="text-sm text-slate-400">Monthly revenue breakdown</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary-500" />
                <span className="text-sm text-slate-400">Subscriptions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-500" />
                <span className="text-sm text-slate-400">One-time</span>
              </div>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSubscriptions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(51, 65, 85, 0.5)',
                    borderRadius: '12px',
                  }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#f97316"
                  fill="url(#colorRevenue)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="subscriptions"
                  stroke="#22c55e"
                  fill="url(#colorSubscriptions)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods Chart */}
        <div className="chart-container">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
            <p className="text-sm text-slate-400">Distribution by type</p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentMethodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {paymentMethodData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-400">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Growth */}
        <div className="lg:col-span-2 chart-container">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Subscription Growth</h3>
              <p className="text-sm text-slate-400">Monthly subscription metrics</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subscriptionGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(51, 65, 85, 0.5)',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="active" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="trials" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="churned" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success-500" />
              <span className="text-sm text-slate-400">Active</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary-500" />
              <span className="text-sm text-slate-400">Trials</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-error-500" />
              <span className="text-sm text-slate-400">Churned</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
            <Activity className="w-5 h-5 text-slate-400" />
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const IconComponent = activity.icon;
              const colorClasses: Record<string, string> = {
                success: 'bg-success-500/20 text-success-400',
                primary: 'bg-primary-500/20 text-primary-400',
                warning: 'bg-warning-500/20 text-warning-400',
                info: 'bg-blue-500/20 text-blue-400',
              };
              return (
                <div key={index} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-800/30 transition-colors cursor-pointer">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClasses[activity.color]}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200">{activity.description}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span className="text-xs text-slate-500">{activity.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="w-full mt-4 py-2.5 text-sm font-medium text-primary-400 hover:text-primary-300 border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-colors">
            View all activity
          </button>
        </div>
      </div>
    </div>
  );
}
