import { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Clock,
  User,
  Activity,
  Download,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { supabase, AuditLog } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function AuditLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('7d');
  const [viewingLog, setViewingLog] = useState<AuditLog | null>(null);
  const [page, setPage] = useState(0);
  const pageSize = 20;

  useEffect(() => {
    if (user) fetchLogs();
  }, [user, actionFilter, entityFilter, dateFilter, page]);

  async function fetchLogs() {
    try {
      const startDate = new Date();
      switch (dateFilter) {
        case '1d': startDate.setDate(startDate.getDate() - 1); break;
        case '7d': startDate.setDate(startDate.getDate() - 7); break;
        case '30d': startDate.setDate(startDate.getDate() - 30); break;
        case '90d': startDate.setDate(startDate.getDate() - 90); break;
      }

      let query = supabase
        .from('audit_logs')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (actionFilter !== 'all') {
        query = query.eq('action', actionFilter);
      }
      if (entityFilter !== 'all') {
        query = query.eq('entity_type', entityFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredLogs = logs.filter((log) =>
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.entity_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActionIcon = (action: string) => {
    if (action.includes('create')) return <Activity className="w-4 h-4 text-success-400" />;
    if (action.includes('update')) return <Activity className="w-4 h-4 text-primary-400" />;
    if (action.includes('delete')) return <Activity className="w-4 h-4 text-error-400" />;
    return <Activity className="w-4 h-4 text-slate-400" />;
  };

  const getActionBadge = (action: string) => {
    if (action.includes('create')) return <span className="badge badge-success">{action}</span>;
    if (action.includes('update')) return <span className="badge badge-primary">{action}</span>;
    if (action.includes('delete')) return <span className="badge badge-error">{action}</span>;
    return <span className="badge badge-neutral">{action}</span>;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
    };
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-slate-400">Track all activities and changes in your account</p>
        <button className="btn-secondary">
          <Download className="w-4 h-4" />
          Export Logs
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search activities..."
              className="input pl-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select
              className="input w-36"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <option value="all">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
            </select>
            <select
              className="input w-36"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="all">All Entities</option>
              <option value="customer">Customer</option>
              <option value="invoice">Invoice</option>
              <option value="subscription">Subscription</option>
              <option value="payment">Payment</option>
              <option value="product">Product</option>
            </select>
            <select
              className="input w-32"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="1d">Last 24h</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs List */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="text-left text-sm font-semibold text-slate-300">Event</th>
                <th className="text-left text-sm font-semibold text-slate-300">Action</th>
                <th className="text-left text-sm font-semibold text-slate-300">Entity</th>
                <th className="text-left text-sm font-semibold text-slate-300">Timestamp</th>
                <th className="text-right text-sm font-semibold text-slate-300">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <div className="spinner w-6 h-6 mx-auto"></div>
                </td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No audit logs found</p>
                </td></tr>
              ) : (
                filteredLogs.map((log) => {
                  const { date, time } = formatTimestamp(log.created_at);
                  return (
                    <tr key={log.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-slate-800">
                            {getActionIcon(log.action)}
                          </div>
                          <div>
                            <p className="font-medium text-white capitalize">{log.action.replace('_', ' ')}</p>
                            <p className="text-xs text-slate-500">{log.ip_address || 'System'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{getActionBadge(log.action)}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-slate-200 capitalize">{log.entity_type}</p>
                          {log.entity_id && (
                            <p className="text-xs text-slate-500 font-mono">{log.entity_id.slice(0, 8)}...</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-400">
                          <Clock className="w-4 h-4" />
                          <div>
                            <p className="text-white">{date}</p>
                            <p className="text-xs">{time}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end">
                          <button
                            onClick={() => setViewingLog(log)}
                            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, logs.length)} entries
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="btn-secondary disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 py-2 text-sm text-slate-400">Page {page + 1}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={logs.length < pageSize}
            className="btn-secondary disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* View Log Modal */}
      {viewingLog && (
        <div className="modal-overlay flex items-center justify-center p-4" onClick={() => setViewingLog(null)}>
          <div className="modal-content max-w-2xl max-h-[90vh] overflow-y-auto slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Log Details</h2>
              <button onClick={() => setViewingLog(null)} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card-subtle p-4">
                  <p className="text-xs text-slate-500 mb-1">Action</p>
                  <p className="font-medium text-white capitalize">{viewingLog.action.replace('_', ' ')}</p>
                </div>
                <div className="glass-card-subtle p-4">
                  <p className="text-xs text-slate-500 mb-1">Entity Type</p>
                  <p className="font-medium text-white capitalize">{viewingLog.entity_type}</p>
                </div>
                <div className="glass-card-subtle p-4">
                  <p className="text-xs text-slate-500 mb-1">Entity ID</p>
                  <p className="font-mono text-sm text-slate-300">{viewingLog.entity_id || 'N/A'}</p>
                </div>
                <div className="glass-card-subtle p-4">
                  <p className="text-xs text-slate-500 mb-1">IP Address</p>
                  <p className="font-mono text-sm text-slate-300">{viewingLog.ip_address || 'N/A'}</p>
                </div>
              </div>

              {viewingLog.old_values && (
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-2">Previous Values</p>
                  <pre className="p-4 rounded-xl bg-slate-800/50 text-xs text-slate-400 overflow-x-auto">
                    {JSON.stringify(viewingLog.old_values, null, 2)}
                  </pre>
                </div>
              )}

              {viewingLog.new_values && (
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-2">New Values</p>
                  <pre className="p-4 rounded-xl bg-slate-800/50 text-xs text-slate-400 overflow-x-auto">
                    {JSON.stringify(viewingLog.new_values, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button onClick={() => setViewingLog(null)} className="btn-secondary flex-1">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
