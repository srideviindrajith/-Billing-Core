import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Key,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  X,
  Check,
  Loader2,
  Clock,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { supabase, ApiKey } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function ApiKeys() {
  const { user } = useAuth();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchApiKeys();
  }, [user]);

  async function fetchApiKeys() {
    try {
      const { data, error } = await supabase.from('api_keys').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setApiKeys(data || []);
    } catch (error) {
      console.error('Error fetching API keys:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateKey(name: string, permissions: { read: boolean; write: boolean }) {
    setSaving(true);
    try {
      const rawKey = `phoenix_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      const keyPrefix = rawKey.substring(0, 12);
      const keyHash = await hashKey(rawKey);

      const { error } = await supabase.from('api_keys').insert({
        user_id: user!.id,
        name,
        key_prefix: keyPrefix,
        key_hash: keyHash,
        permissions,
      });

      if (error) throw error;
      setNewKey(rawKey);
      fetchApiKeys();
    } catch (error) {
      console.error('Error creating API key:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleRevokeKey(id: string) {
    if (!confirm('Are you sure? This will immediately disable this API key.')) return;
    await supabase.from('api_keys').update({ status: 'revoked' }).eq('id', id);
    fetchApiKeys();
  }

  async function handleDeleteKey(id: string) {
    if (!confirm('Delete this API key permanently?')) return;
    await supabase.from('api_keys').delete().eq('id', id);
    fetchApiKeys();
  }

  const hashKey = async (key: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(key);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-slate-400">Manage API keys for integrations</p>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create API Key
        </button>
      </div>

      {/* Warning Banner */}
      <div className="glass-card p-4 border-warning-500/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-warning-400">Security Notice</p>
            <p className="text-xs text-slate-400 mt-1">
              API keys provide full access to your billing data. Never share keys publicly or commit them to code repositories.
              Regenerate keys if you suspect they've been compromised.
            </p>
          </div>
        </div>
      </div>

      {/* Keys List */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Key</th>
                <th className="text-left text-sm font-semibold text-slate-300">Permissions</th>
                <th className="text-left text-sm font-semibold text-slate-300">Last Used</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-left text-sm font-semibold text-slate-300">Created</th>
                <th className="text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" /></td></tr>
              ) : apiKeys.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <Key className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No API keys yet</p>
                  <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">Create your first API key</button>
                </td></tr>
              ) : (
                apiKeys.map((key) => (
                  <tr key={key.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-slate-500" />
                        <span className="font-mono text-sm text-slate-300">{key.key_prefix}...</span>
                        <button
                          onClick={() => copyToClipboard(key.key_prefix)}
                          className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${(key.permissions as any)?.read ? 'badge-success' : 'badge-neutral'}`}>
                          Read
                        </span>
                        <span className={`badge ${(key.permissions as any)?.write ? 'badge-success' : 'badge-neutral'}`}>
                          Write
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-400">
                        {key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${key.status === 'active' ? 'badge-success' : 'badge-error'}`}>
                        {key.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-400">{new Date(key.created_at).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {key.status === 'active' && (
                          <button
                            onClick={() => handleRevokeKey(key.id)}
                            className="px-3 py-1.5 rounded-lg text-sm text-warning-400 hover:bg-warning-500/10 transition-colors"
                          >
                            Revoke
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteKey(key.id)}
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
      {showCreateModal && !newKey && (
        <CreateKeyModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateKey}
          saving={saving}
        />
      )}

      {/* Show New Key */}
      {newKey && (
        <div className="modal-overlay flex items-center justify-center p-4">
          <div className="modal-content max-w-lg slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">API Key Created</h2>
            </div>
            <div className="p-4 rounded-xl bg-success-500/10 border border-success-500/20">
              <p className="text-sm text-success-400 mb-2">
                Your API key has been created. Copy it now - you won't be able to see it again.
              </p>
              <div className="relative">
                <input
                  type="text"
                  className="input pr-24 font-mono text-sm bg-slate-800"
                  value={newKey}
                  readOnly
                />
                <button
                  onClick={() => copyToClipboard(newKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 btn-secondary py-1.5 px-3 text-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
            </div>
            <button
              onClick={() => {
                setNewKey(null);
                setShowCreateModal(false);
              }}
              className="btn-primary w-full mt-4"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateKeyModal({
  onClose,
  onCreate,
  saving,
}: {
  onClose: () => void;
  onCreate: (name: string, permissions: { read: boolean; write: boolean }) => void;
  saving: boolean;
}) {
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState({ read: true, write: true });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(name, permissions);
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Create API Key</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Key Name <span className="text-error-400">*</span></label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Production Server, Development"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-1">Give your key a descriptive name to identify it later</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Permissions</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-primary-500"
                  checked={permissions.read}
                  onChange={(e) => setPermissions({ ...permissions, read: e.target.checked })}
                />
                <div>
                  <p className="text-sm text-white">Read Access</p>
                  <p className="text-xs text-slate-500">View all data (customers, invoices, etc.)</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-primary-500"
                  checked={permissions.write}
                  onChange={(e) => setPermissions({ ...permissions, write: e.target.checked })}
                />
                <div>
                  <p className="text-sm text-white">Write Access</p>
                  <p className="text-xs text-slate-500">Create and update records</p>
                </div>
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving || (!permissions.read && !permissions.write)} className="btn-primary flex-1">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Key className="w-4 h-4" />Create Key</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
