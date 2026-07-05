import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  UserPlus,
  Edit,
  Trash2,
  X,
  Check,
  Loader2,
  Mail,
  Clock,
  Shield,
  User,
} from 'lucide-react';
import { supabase, TeamMember, Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Team() {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState<(TeamMember & { profiles?: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchTeamMembers();
  }, [user]);

  async function fetchTeamMembers() {
    try {
      const { data, error } = await supabase.from('team_members').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTeamMembers(data || []);
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleInvite(email: string, role: string) {
    setSaving(true);
    try {
      const { error } = await supabase.from('team_members').insert({
        user_id: user!.id,
        email,
        role,
        invited_by: user!.id,
      });
      if (error) throw error;
      setShowInviteModal(false);
      fetchTeamMembers();
    } catch (error) {
      console.error('Error inviting team member:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveMember(id: string) {
    if (!confirm('Remove this team member?')) return;
    await supabase.from('team_members').delete().eq('id', id);
    fetchTeamMembers();
  }

  async function handleUpdateRole(id: string, role: string) {
    await supabase.from('team_members').update({ role }).eq('id', id);
    fetchTeamMembers();
  }

  const filteredMembers = teamMembers.filter((member) =>
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    const styles: Record<string, string> = {
      owner: 'bg-primary-500/15 text-primary-400 border border-primary-500/20',
      admin: 'bg-success-500/15 text-success-400 border border-success-500/20',
      member: 'bg-slate-500/15 text-slate-400 border border-slate-500/20',
      viewer: 'bg-slate-500/15 text-slate-500 border border-slate-500/20',
    };
    return <span className={`badge ${styles[role] || styles.member}`}>{role}</span>;
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'badge-success',
      pending: 'badge-warning',
      inactive: 'badge-neutral',
    };
    return <span className={`badge ${styles[status]}`}>{status}</span>;
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-slate-400">Manage your team and permissions</p>
        <button onClick={() => setShowInviteModal(true)} className="btn-primary">
          <UserPlus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search team members..."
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
                <th className="text-left text-sm font-semibold text-slate-300">Member</th>
                <th className="text-left text-sm font-semibold text-slate-300">Role</th>
                <th className="text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="text-left text-sm font-semibold text-slate-300">Invited</th>
                <th className="text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" /></td></tr>
              ) : filteredMembers.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <User className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No team members yet</p>
                  <button onClick={() => setShowInviteModal(true)} className="mt-4 btn-primary">Invite your first team member</button>
                </td></tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-medium">
                          {member.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-white">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getRoleBadge(member.role)}</td>
                    <td className="px-6 py-4">{getStatusBadge(member.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Clock className="w-4 h-4" />
                        {new Date(member.invited_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          className="input w-28 text-sm py-1.5"
                          value={member.role}
                          onChange={(e) => handleUpdateRole(member.id, e.target.value)}
                          disabled={member.role === 'owner'}
                        >
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                          <option value="viewer">Viewer</option>
                        </select>
                        {member.role !== 'owner' && (
                          <button onClick={() => handleRemoveMember(member.id)} className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Info */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Role Permissions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-800/30">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-primary-400" />
              <span className="font-medium text-white">Owner</span>
            </div>
            <p className="text-xs text-slate-400">Full access to all features and settings</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/30">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-success-400" />
              <span className="font-medium text-white">Admin</span>
            </div>
            <p className="text-xs text-slate-400">Manage customers, invoices, and team</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/30">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-white">Member</span>
            </div>
            <p className="text-xs text-slate-400">Create and edit customers and invoices</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/30">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-slate-500" />
              <span className="font-medium text-white">Viewer</span>
            </div>
            <p className="text-xs text-slate-400">Read-only access to all data</p>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <InviteModal
          onClose={() => setShowInviteModal(false)}
          onInvite={handleInvite}
          saving={saving}
        />
      )}
    </div>
  );
}

function InviteModal({
  onClose,
  onInvite,
  saving,
}: {
  onClose: () => void;
  onInvite: (email: string, role: string) => void;
  saving: boolean;
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInvite(email, role);
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Invite Team Member</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email <span className="text-error-400">*</span></label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                className="input pl-11"
                placeholder="colleague@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Role</label>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Mail className="w-4 h-4" />Send Invite</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
