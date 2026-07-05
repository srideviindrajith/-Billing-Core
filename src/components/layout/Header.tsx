import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Bell,
  Search,
  Plus,
  HelpCircle,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';

const pageTitleMap: Record<string, string> = {
  '/': 'Dashboard',
  '/customers': 'Customers',
  '/invoices': 'Invoices',
  '/subscriptions': 'Subscriptions',
  '/payments': 'Payments',
  '/taxes': 'Tax Rates',
  '/discounts': 'Discounts',
  '/products': 'Products',
  '/reports': 'Reports & Analytics',
  '/audit-logs': 'Audit Logs',
  '/settings': 'Settings',
  '/team': 'Team Members',
  '/api-keys': 'API Keys',
};

export function Header() {
  const location = useLocation();
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const pageTitle = pageTitleMap[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-slate-900/50 backdrop-blur-xl border-b border-slate-800/50 sticky top-0 z-30">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left section */}
        <div className="flex items-center gap-6">
          <div>
            <h2 className="text-xl font-bold text-white">{pageTitle}</h2>
            <p className="text-xs text-slate-500">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Center - Search */}
        <div className={`flex-1 max-w-xl mx-8 transition-all duration-200 ${searchFocused ? 'scale-105' : ''}`}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search customers, invoices, subscriptions..."
              className="w-full pl-11 pr-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-slate-700 rounded text-xs text-slate-400">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Quick Create */}
          <button className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-slate-800 mx-2" />

          {/* Status indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success-500/10 border border-success-500/20">
            <div className="w-2 h-2 rounded-full bg-success-400 animate-pulse" />
            <span className="text-xs font-medium text-success-400">All Systems Operational</span>
          </div>

          {/* Apps grid */}
          <button className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors">
            <LayoutGrid className="w-5 h-5" />
          </button>

          {/* Help */}
          <button className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors">
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors relative"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-slate-900" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 glass-card p-4 shadow-2xl fade-in">
                <h3 className="font-semibold text-white mb-3">Notifications</h3>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-success-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-success-400 text-sm">$</span>
                      </div>
                      <div>
                        <p className="text-sm text-slate-200">Payment received</p>
                        <p className="text-xs text-slate-500">$2,500 from Acme Corp</p>
                        <p className="text-xs text-slate-600 mt-1">2 minutes ago</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-400 text-sm">+</span>
                      </div>
                      <div>
                        <p className="text-sm text-slate-200">New subscription</p>
                        <p className="text-xs text-slate-500">Growth Plan - $199/mo</p>
                        <p className="text-xs text-slate-600 mt-1">15 minutes ago</p>
                      </div>
                    </div>
                  </div>
                </div>
                <button className="w-full mt-3 py-2 text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors">
                  View all notifications
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
