import { useState, useEffect } from 'react';
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  CreditCard,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import { useAuth } from '../lib/auth-context';

const revenueData = [
  { month: 'Jan', mrr: 125000, arr: 1500000, revenue: 145000, churn: 12000 },
  { month: 'Feb', mrr: 132000, arr: 1584000, revenue: 158000, churn: 8000 },
  { month: 'Mar', mrr: 138000, arr: 1656000, revenue: 162000, churn: 15000 },
  { month: 'Apr', mrr: 145000, arr: 1740000, revenue: 175000, churn: 9000 },
  { month: 'May', mrr: 152000, arr: 1824000, revenue: 168000, churn: 11000 },
  { month: 'Jun', mrr: 158000, arr: 1896000, revenue: 185000, churn: 12000 },
  { month: 'Jul', mrr: 165000, arr: 1980000, revenue: 198000, churn: 8000 },
];

const customerGrowthData = [
  { month: 'Jan', new: 45, churned: 12, net: 33 },
  { month: 'Feb', new: 52, churned: 8, net: 44 },
  { month: 'Mar', new: 38, churned: 15, net: 23 },
  { month: 'Apr', new: 61, churned: 9, net: 52 },
  { month: 'May', new: 55, churned: 20, net: 35 },
  { month: 'Jun', new: 67, churned: 12, net: 55 },
  { month: 'Jul', new: 72, churned: 16, net: 56 },
];

const planDistribution = [
  { name: 'Starter', value: 125, color: '#94a3b8' },
  { name: 'Growth', value: 180, color: '#f97316' },
  { name: 'Pro', value: 95, color: '#22c55e' },
  { name: 'Enterprise', value: 32, color: '#3b82f6' },
];

const invoiceStatusData = [
  { name: 'Paid', value: 856, color: '#22c55e' },
  { name: 'Pending', value: 124, color: '#f59e0b' },
  { name: 'Overdue', value: 45, color: '#ef4444' },
  { name: 'Draft', value: 67, color: '#64748b' },
];

export function Reports() {
  const { profile } = useAuth();
  const [dateRange, setDateRange] = useState('30d');

  const KPICard = ({ title, value, change, trend, icon: Icon }: { title: string; value: string; change?: number; trend?: 'up' | 'down'; icon: typeof DollarSign }) => (
    <div className="kpi-card">
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' ? <ArrowUpRight className="w-4 h-4 text-success-400" /> : <ArrowDownRight className="w-4 h-4 text-error-400" />}
              <span className={`text-sm ${trend === 'up' ? 'text-success-400' : 'text-error-400'}`}>
                {change > 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-slate-500">vs last period</span>
            </div>
          )}
        </div>
        <div className="p-3 rounded-xl bg-primary-500/20 text-primary-400">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">Analytics and insights for your billing operations</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input w-32"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="12m">Last 12 months</option>
          </select>
          <button className="btn-secondary">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Revenue" value="$1.24M" change={12.5} trend="up" icon={DollarSign} />
        <KPICard title="Monthly Recurring Revenue" value="$165,000" change={8.2} trend="up" icon={TrendingUp} />
        <KPICard title="Active Customers" value="412" change={5.4} trend="up" icon={Users} />
        <KPICard title="Net Revenue Retention" value="108.2%" change={3.1} trend="up" icon={CreditCard} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Overview */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-white mb-6">Revenue Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(51, 65, 85, 0.5)', borderRadius: '12px' }}
                  formatter={(value: number) => [`$${(value / 1000).toFixed(0)}k`, '']}
                />
                <Area type="monotone" dataKey="mrr" stroke="#f97316" fill="url(#colorMrr)" strokeWidth={2} name="MRR" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Growth */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-white mb-6">Customer Growth</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(51, 65, 85, 0.5)', borderRadius: '12px' }}
                />
                <Legend />
                <Bar dataKey="new" fill="#22c55e" radius={[4, 4, 0, 0]} name="New" />
                <Bar dataKey="churned" fill="#ef4444" radius={[4, 4, 0, 0]} name="Churned" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Churn Analysis */}
        <div className="chart-container lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-6">Monthly Recurring Revenue vs Churn</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(51, 65, 85, 0.5)', borderRadius: '12px' }}
                  formatter={(value: number) => [`$${(value / 1000).toFixed(0)}k`, '']}
                />
                <Area type="monotone" dataKey="mrr" stroke="#22c55e" fill="rgba(34, 197, 94, 0.1)" strokeWidth={2} name="MRR" />
                <Line type="monotone" dataKey="churn" stroke="#ef4444" strokeWidth={2} dot={false} name="Churn" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plan Distribution */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-white mb-6">Plan Distribution</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={planDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value">
                  {planDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {planDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-400">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Status */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-white mb-6">Invoice Status</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={invoiceStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value">
                  {invoiceStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {invoiceStatusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-400">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="lg:col-span-2 chart-container">
          <h3 className="text-lg font-semibold text-white mb-6">Key Performance Metrics</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">ARPU</p>
              <p className="text-xl font-bold text-white mt-1">$400</p>
              <p className="text-xs text-success-400 mt-1">+5.2% vs last month</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">LTV</p>
              <p className="text-xl font-bold text-white mt-1">$14,400</p>
              <p className="text-xs text-success-400 mt-1">+8.1% vs last month</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">CAC</p>
              <p className="text-xl font-bold text-white mt-1">$125</p>
              <p className="text-xs text-error-400 mt-1">+2.3% vs last month</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">LTV:CAC</p>
              <p className="text-xl font-bold text-white mt-1">115:1</p>
              <p className="text-xs text-success-400 mt-1">Healthy ratio</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">Churn Rate</p>
              <p className="text-xl font-bold text-white mt-1">2.1%</p>
              <p className="text-xs text-success-400 mt-1">Below industry avg</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">Expansion Rate</p>
              <p className="text-xl font-bold text-white mt-1">18.5%</p>
              <p className="text-xs text-success-400 mt-1">Strong growth</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">Trial Conv.</p>
              <p className="text-xl font-bold text-white mt-1">32%</p>
              <p className="text-xs text-success-400 mt-1">Above target</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">Invoice Acc.</p>
              <p className="text-xl font-bold text-white mt-1">86%</p>
              <p className="text-xs text-warning-400 mt-1">Acceptable</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
