import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Wallet,
  Receipt,
  Percent,
  Package,
  BarChart3,
  Settings,
  ShieldCheck,
  UserPlus,
  Key,
  Bell,
  ChevronLeft,
  ChevronRight,
  Flame,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context';

const mainNavItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Customers', path: '/customers' },
  { icon: FileText, label: 'Invoices', path: '/invoices' },
  { icon: CreditCard, label: 'Subscriptions', path: '/subscriptions' },
  { icon: Wallet, label: 'Payments', path: '/payments' },
];

const revenueNavItems = [
  { icon: Receipt, label: 'Taxes', path: '/taxes' },
  { icon: Percent, label: 'Discounts', path: '/discounts' },
  { icon: Package, label: 'Products', path: '/products' },
];

const insightsNavItems = [
  { icon: BarChart3, label: 'Reports', path: '/reports' },
  { icon: ShieldCheck, label: 'Audit Logs', path: '/audit-logs' },
];

const settingsNavItems = [
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: UserPlus, label: 'Team', path: '/team' },
  { icon: Key, label: 'API Keys', path: '/api-keys' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();

  const NavItem = ({ icon: Icon, label, path }: { icon: typeof LayoutDashboard; label: string; path: string }) => {
    const isActive = location.pathname === path;

    return (
      <NavLink
        to={path}
        className={`nav-item ${isActive ? 'nav-item-active' : ''} ${collapsed ? 'justify-center' : ''}`}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        {!collapsed && <span className="font-medium">{label}</span>}
      </NavLink>
    );
  };

  const NavSection = ({ title, items }: { title: string; items: typeof mainNavItems }) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          {title}
        </p>
      )}
      {items.map((item) => (
        <NavItem key={item.path} {...item} />
      ))}
    </div>
  );

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/50 transition-all duration-300 z-40 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className={`h-16 flex items-center ${collapsed ? 'justify-center' : 'px-6'} border-b border-slate-800/50`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25">
            <Flame className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-bold text-white">Phoenix</h1>
              <p className="text-xs text-slate-500">Billing Core</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-6 overflow-y-auto">
        <NavSection title="Overview" items={mainNavItems} />
        <NavSection title="Revenue" items={revenueNavItems} />
        <NavSection title="Insights" items={insightsNavItems} />
        <NavSection title="Configuration" items={settingsNavItems} />
      </nav>

      {/* User section */}
      <div className={`p-4 border-t border-slate-800/50 ${collapsed ? 'flex justify-center' : ''}`}>
        {collapsed ? (
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 font-medium">
            {user?.name?.charAt(0) || 'D'}
          </div>
        ) : (
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 cursor-pointer transition-colors group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-medium">
              {user?.name?.charAt(0) || 'D'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-200 truncate">{user?.name || 'Demo User'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email || 'demo@phoenix.dev'}</p>
            </div>
            <button
              onClick={signOut}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors shadow-lg"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
