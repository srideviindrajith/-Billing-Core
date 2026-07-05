import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Package,
  Edit,
  Trash2,
  Eye,
  X,
  Check,
  Loader2,
  Tag,
  Layers,
  Archive,
} from 'lucide-react';
import { supabase, Product, Plan } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';

export function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState<(Product & { plans?: Plan[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  async function fetchProducts() {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, plans(*)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProduct(data: Partial<Product>) {
    setSaving(true);
    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update({
            ...data,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert({
          ...data,
          user_id: user!.id,
        });
        if (error) throw error;
      }
      setShowCreateModal(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Are you sure you want to delete this product? All associated plans will also be deleted.')) return;
    try {
      await supabase.from('plans').delete().eq('product_id', id);
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  }

  async function handleArchiveProduct(id: string, status: 'active' | 'archived') {
    try {
      await supabase.from('products').update({ status }).eq('id', id);
      fetchProducts();
    } catch (error) {
      console.error('Error archiving product:', error);
    }
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.product_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">Manage products and pricing plans</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Total Products</p>
          <p className="text-2xl font-bold text-white mt-1">{products.length}</p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Active</p>
          <p className="text-2xl font-bold text-success-400 mt-1">
            {products.filter((p) => p.status === 'active').length}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Archived</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">
            {products.filter((p) => p.status === 'archived').length}
          </p>
        </div>
        <div className="kpi-card">
          <p className="text-sm text-slate-400">Total Plans</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">
            {products.reduce((sum, p) => sum + (p.plans?.length || 0), 0)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search products..."
            className="input pl-11"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="col-span-full text-center py-12 glass-card">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No products found</p>
            <button onClick={() => setShowCreateModal(true)} className="mt-4 btn-primary">
              Add your first product
            </button>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="kpi-card hover:scale-[1.02] transition-transform cursor-pointer" onClick={() => setViewingProduct(product)}>
              <div className="flex items-start justify-between relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400">
                    {product.icon ? (
                      <span className="text-lg">{product.icon}</span>
                    ) : (
                      <Package className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{product.name}</h3>
                    <p className="text-xs text-slate-500">{product.product_code}</p>
                  </div>
                </div>
                <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                  {product.status}
                </span>
              </div>

              {product.description && (
                <p className="text-sm text-slate-400 mt-3 line-clamp-2 relative z-10">{product.description}</p>
              )}

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800/50 relative z-10">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-500" />
                  <span className="text-sm text-slate-400">{product.plans?.length || 0} plans</span>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setEditingProduct(product)}
                    className="p-2 rounded-lg text-slate-400 hover:text-primary-400 hover:bg-slate-700/50 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleArchiveProduct(product.id, product.status === 'active' ? 'archived' : 'active')}
                    className="p-2 rounded-lg text-slate-400 hover:text-warning-400 hover:bg-slate-700/50 transition-colors"
                    title={product.status === 'active' ? 'Archive' : 'Activate'}
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-error-400 hover:bg-slate-700/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingProduct) && (
        <ProductModal
          product={editingProduct}
          onClose={() => {
            setShowCreateModal(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          saving={saving}
        />
      )}

      {/* View Modal */}
      {viewingProduct && (
        <ProductViewModal
          product={viewingProduct}
          onClose={() => setViewingProduct(null)}
          onEdit={() => {
            setEditingProduct(viewingProduct);
            setViewingProduct(null);
          }}
        />
      )}
    </div>
  );
}

function ProductModal({
  product,
  onClose,
  onSave,
  saving,
}: {
  product: Product | null;
  onClose: () => void;
  onSave: (data: Partial<Product>) => void;
  saving: boolean;
}) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || '',
    icon: product?.icon || '',
    status: product?.status || 'active',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{product ? 'Edit Product' : 'New Product'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Name <span className="text-error-400">*</span>
            </label>
            <input
              type="text"
              className="input"
              placeholder="Product name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              className="input min-h-[80px] resize-none"
              placeholder="Product description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., SaaS, Services"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
              <select
                className="input"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Icon Emoji</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., 📦, 💼, ⚡"
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              maxLength={2}
            />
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
                  {product ? 'Update Product' : 'Create Product'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProductViewModal({
  product,
  onClose,
  onEdit,
}: {
  product: Product & { plans?: Plan[] };
  onClose: () => void;
  onEdit: () => void;
}) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, [product.id]);

  async function fetchPlans() {
    const { data } = await supabase.from('plans').select('*').eq('product_id', product.id);
    setPlans(data || []);
    setPlansLoading(false);
  }

  const formatCurrency = (cents: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(cents / 100);
  };

  const handleAddPlan = async () => {
    const name = prompt('Plan name:');
    if (!name) return;

    const priceStr = prompt('Price (in dollars):');
    if (!priceStr) return;

    const price = parseFloat(priceStr) * 100;
    if (isNaN(price)) return;

    await supabase.from('plans').insert({
      product_id: product.id,
      name,
      price_cents: price,
      interval: 'month',
    });
    fetchPlans();
  };

  return (
    <div className="modal-overlay flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content max-w-2xl slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400 text-lg">
              {product.icon || <Package className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{product.name}</h2>
              <p className="text-sm text-slate-500">{product.product_code}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {product.description && (
            <div className="glass-card-subtle p-4">
              <p className="text-sm text-slate-400">{product.description}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Category</p>
              <p className="text-sm text-white">{product.category || 'N/A'}</p>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Status</p>
              <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                {product.status}
              </span>
            </div>
            <div className="glass-card-subtle p-4">
              <p className="text-xs text-slate-500 mb-1">Plans</p>
              <p className="text-sm text-white">{plans.length}</p>
            </div>
          </div>

          {/* Plans */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white">Pricing Plans</h3>
              <button onClick={handleAddPlan} className="text-sm text-primary-400 hover:text-primary-300">
                + Add Plan
              </button>
            </div>

            {plansLoading ? (
              <div className="text-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-primary-500 mx-auto" />
              </div>
            ) : plans.length === 0 ? (
              <div className="glass-card-subtle p-8 text-center">
                <Tag className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No pricing plans yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {plans.map((plan) => (
                  <div key={plan.id} className="glass-card-subtle p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{plan.name}</p>
                      <p className="text-xs text-slate-500">{plan.plan_code}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-white">{formatCurrency(plan.price_cents, plan.currency)}</p>
                      <p className="text-xs text-slate-500">/{plan.interval === 'month' ? 'mo' : plan.interval === 'year' ? 'yr' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1">
              Close
            </button>
            <button onClick={onEdit} className="btn-primary flex-1">
              <Edit className="w-4 h-4" />
              Edit Product
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
