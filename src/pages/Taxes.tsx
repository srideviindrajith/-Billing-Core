import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Percent,
  Edit,
  Trash2,
  X,
  Check,
  Loader2,
  Globe,
  MapPin,
} from 'lucide-react';
import { supabase, TaxRate } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Taxes() {
  const { user } = useAuth();
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTaxRate, setEditingTaxRate] = useState<TaxRate | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchTaxRates();
  }, [user]);

  async function fetchTaxRates() {
    try {
      const { data, error } = await supabase.from('tax_rates').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTaxRates(data || []);
    } catch (error) {
      console.error('Error fetching tax rates:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTaxRate(data: Partial<TaxRate>) {
    setSaving(true);
    try {
      if (editingTaxRate) {
        const { error } = await supabase.from('tax_rates').update(data).eq('id', editingTaxRate.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('tax_rates').insert({ ...data, user_id: user!.id });
        if (error) throw error;
      }
      setShowCreateModal(false);
      setEditingTaxRate(null);
      fetchTaxRates();
    } catch (error) {
      console.error('Error saving tax rate:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this tax rate?')) return;
    await supabase.from('tax_rates').delete().eq('id', id);
    fetchTaxRates();
  }

  const filteredTaxRates = taxRates.filter((tax) =>
    tax.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-slate-400">Configure tax rates for invoicing</p>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Tax Rate
        </button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search tax rates..."
            className="input pl-11"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
          </div>
        ) : filteredTaxRates.length === 0 ? (
          <div className="col-span-full glass-card p-12 text-center">
            <Percent className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No tax rates configured</p>
            <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">
              Add your first tax rate
            </button>
          </div>
        ) : (
          filteredTaxRates.map((tax) => (
            <div key={tax.id} className="kpi-card">
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <h3 className="font-semibold text-white">{tax.name}</h3>
                  <p className="text-2xl font-bold text-primary-400 mt-1">{(tax.rate * 100).toFixed(2)}%</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingTaxRate(tax)}
                    className="p-2 rounded-lg text-slate-400 hover:text-primary-400 hover:bg-slate-700/50 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(tax.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-4 relative z-10">
                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                  <Globe className="w-4 h-4" />
                  {tax.country || 'All Countries'}
                </div>
                {tax.state && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-400">
                    <MapPin className="w-4 h-4" />
                    {tax.state}
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 relative z-10">
                <span className={`badge ${tax.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                  {tax.status}
                </span>
                <span className="badge badge-neutral">{tax.tax_type.toUpperCase()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {(showCreateModal || editingTaxRate) && (
        <div className="modal-overlay flex items-center justify-center p-4" onClick={() => { setShowCreateModal(false); setEditingTaxRate(null); }}>
          <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{editingTaxRate ? 'Edit Tax Rate' : 'New Tax Rate'}</h2>
              <button onClick={() => { setShowCreateModal(false); setEditingTaxRate(null); }} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const formData = new FormData(form);
              handleSaveTaxRate({
                name: formData.get('name') as string,
                rate: parseFloat(formData.get('rate') as string) / 100,
                country: formData.get('country') as string || null,
                state: formData.get('state') as string || null,
                tax_type: formData.get('tax_type') as any,
                is_inclusive: formData.get('is_inclusive') === 'true',
                status: 'active',
              });
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Name <span className="text-error-400">*</span></label>
                <input name="name" type="text" className="input" placeholder="e.g., California Sales Tax" required defaultValue={editingTaxRate?.name || ''} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Rate (%) <span className="text-error-400">*</span></label>
                <input name="rate" type="number" className="input" step="0.0001" required defaultValue={editingTaxRate ? editingTaxRate.rate * 100 : ''} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Country</label>
                  <input name="country" type="text" className="input" placeholder="US" defaultValue={editingTaxRate?.country || ''} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">State</label>
                  <input name="state" type="text" className="input" placeholder="CA" defaultValue={editingTaxRate?.state || ''} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Type</label>
                  <select name="tax_type" className="input" defaultValue={editingTaxRate?.tax_type || 'sales'}>
                    <option value="sales">Sales Tax</option>
                    <option value="vat">VAT</option>
                    <option value="gst">GST</option>
                    <option value="hst">HST</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Inclusive</label>
                  <select name="is_inclusive" className="input" defaultValue={editingTaxRate?.is_inclusive ? 'true' : 'false'}>
                    <option value="false">Exclusive</option>
                    <option value="true">Inclusive</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => { setShowCreateModal(false); setEditingTaxRate(null); }} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" />Save</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
