import { useState } from 'react';
import {
  Settings as SettingsIcon,
  Building2,
  CreditCard,
  Bell,
  Globe,
  Shield,
  Palette,
  Check,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { supabase } from '../lib/supabase';

export function Settings() {
  const { profile, user } = useAuth();
  const [activeTab, setActiveTab] = useState('company');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [companyData, setCompanyData] = useState({
    company_name: profile?.company_name || '',
    email: user?.email || '',
  });

  const [notificationData, setNotificationData] = useState({
    email_payments: true,
    email_invoices: true,
    email_subscriptions: true,
    email_marketing: false,
    push_payments: true,
    push_daily_summary: true,
  });

  const handleSaveCompany = async () => {
    setSaving(true);
    try {
      await supabase
        .from('profiles')
        .update({ company_name: companyData.company_name })
        .eq('user_id', user!.id);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'language', label: 'Language & Region', icon: Globe },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <p className="text-slate-400">Manage your account settings and preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0">
          <div className="glass-card p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-item w-full ${activeTab === tab.id ? 'nav-item-active' : ''}`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'company' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Company Information</h2>
              <div className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Company Name</label>
                  <input
                    type="text"
                    className="input"
                    value={companyData.company_name}
                    onChange={(e) => setCompanyData({ ...companyData, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    className="input opacity-60 cursor-not-allowed"
                    value={companyData.email}
                    disabled
                  />
                  <p className="text-xs text-slate-500 mt-1">Contact support to change your email</p>
                </div>
                <button
                  onClick={handleSaveCompany}
                  disabled={saving}
                  className="btn-primary mt-4"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <><Check className="w-4 h-4" />Saved</> : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Notification Preferences</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-300 mb-4">Email Notifications</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'email_payments', label: 'Payment received', desc: 'Get notified when a payment is successfully processed' },
                      { key: 'email_invoices', label: 'Invoice events', desc: 'Alerts for sent, paid, and overdue invoices' },
                      { key: 'email_subscriptions', label: 'Subscription updates', desc: 'New subscriptions, cancellations, and status changes' },
                      { key: 'email_marketing', label: 'Product updates', desc: 'New features and product announcements' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 cursor-pointer transition-colors">
                        <div>
                          <p className="text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-primary-500 focus:ring-primary-500"
                          checked={notificationData[item.key as keyof typeof notificationData]}
                          onChange={(e) => setNotificationData({ ...notificationData, [item.key]: e.target.checked })}
                        />
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-300 mb-4">Push Notifications</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'push_payments', label: 'Payment alerts', desc: 'Instant notification for payments' },
                      { key: 'push_daily_summary', label: 'Daily summary', desc: 'Brief daily report of your billing activity' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 cursor-pointer transition-colors">
                        <div>
                          <p className="text-sm font-medium text-white">{item.label}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-primary-500 focus:ring-primary-500"
                          checked={notificationData[item.key as keyof typeof notificationData]}
                          onChange={(e) => setNotificationData({ ...notificationData, [item.key]: e.target.checked })}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Security Settings</h2>
              <div className="space-y-4 max-w-lg">
                <div className="p-4 rounded-xl bg-slate-800/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">Two-Factor Authentication</p>
                      <p className="text-xs text-slate-500">Add an extra layer of security</p>
                    </div>
                    <button className="btn-secondary text-sm">Enable</button>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">Change Password</p>
                      <p className="text-xs text-slate-500">Update your account password</p>
                    </div>
                    <button className="btn-secondary text-sm">Update</button>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">Active Sessions</p>
                      <p className="text-xs text-slate-500">Manage your logged-in devices</p>
                    </div>
                    <button className="btn-secondary text-sm">Manage</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Appearance</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Theme</label>
                  <div className="grid grid-cols-3 gap-4">
                    <button className="p-4 rounded-xl bg-slate-900 border border-primary-500 relative">
                      <div className="h-16 bg-slate-800 rounded-lg mb-2" />
                      <p className="text-sm text-white text-center">Dark</p>
                      <div className="absolute top-2 right-2 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </button>
                    <button className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors opacity-50 cursor-not-allowed">
                      <div className="h-16 bg-slate-200 rounded-lg mb-2" />
                      <p className="text-sm text-slate-400 text-center">Light</p>
                    </button>
                    <button className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors opacity-50 cursor-not-allowed">
                      <div className="h-16 bg-gradient-to-b from-slate-200 to-slate-800 rounded-lg mb-2" />
                      <p className="text-sm text-slate-400 text-center">System</p>
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Dark theme optimized for billing operations</p>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'billing' || activeTab === 'language') && (
            <div className="glass-card p-6 text-center py-12">
              <SettingsIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">This section is coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
