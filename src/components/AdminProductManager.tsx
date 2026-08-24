import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  X,
  Package,
  Layers,
  Sparkles,
  Check
} from 'lucide-react';

export const AdminProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [category, setCategory] = useState<string>('Electronics');
  const [newCategoryInput, setNewCategoryInput] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [stock, setStock] = useState<string>('15');
  const [featured, setFeatured] = useState<boolean>(false);
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [specKey, setSpecKey] = useState<string>('');
  const [specValue, setSpecValue] = useState<string>('');
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const { showToast } = useToast();

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.getProducts({ category: selectedCategory, search }),
        api.getCategories()
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory, search]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setOriginalPrice('');
    setCategory(categories[0]?.name || 'Electronics');
    setNewCategoryInput('');
    setImageUrl('https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80');
    setStock('20');
    setFeatured(false);
    setTags(['Trending', 'New Arrival']);
    setSpecs({
      'Connectivity': 'Bluetooth 5.3 & USB-C',
      'Material': 'Aerospace Aluminum Alloy',
      'Warranty': '2 Years'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setDescription(p.description);
    setPrice(String(p.price));
    setOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setCategory(p.category);
    setNewCategoryInput('');
    setImageUrl(p.imageUrl);
    setStock(String(p.stock));
    setFeatured(Boolean(p.featured));
    setTags(p.tags || []);
    setSpecs(p.specs || {});
    setIsModalOpen(true);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter(item => item !== t));
  };

  const handleAddSpec = () => {
    if (specKey.trim() && specValue.trim()) {
      setSpecs({ ...specs, [specKey.trim()]: specValue.trim() });
      setSpecKey('');
      setSpecValue('');
    }
  };

  const handleRemoveSpec = (key: string) => {
    const next = { ...specs };
    delete next[key];
    setSpecs(next);
  };

  const handleQuickStockUpdate = async (productId: string, delta: number) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    const newStock = Math.max(0, prod.stock + delta);

    try {
      await api.updateProduct(productId, { stock: newStock });
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
      showToast('info', 'Stock Updated', `Inventory for "${prod.title}" set to ${newStock}`);
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message);
    }
  };

  const handleDeleteProduct = async (productId: string, productTitle: string) => {
    if (confirm(`Are you sure you want to permanently delete "${productTitle}"?`)) {
      try {
        await api.deleteProduct(productId);
        setProducts(prev => prev.filter(p => p.id !== productId));
        showToast('success', 'Product Deleted', `"${productTitle}" removed from database.`);
      } catch (err: any) {
        showToast('error', 'Delete Failed', err.message);
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalCategory = newCategoryInput.trim() || category;
    if (!title.trim() || !price || !imageUrl.trim()) {
      showToast('error', 'Missing Fields', 'Please complete title, price, and image URL.');
      return;
    }

    try {
      setIsSaving(true);
      const payload: Partial<Product> = {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        category: finalCategory,
        imageUrl: imageUrl.trim(),
        stock: Number(stock || 0),
        featured,
        tags,
        specs
      };

      if (editingProduct) {
        const res = await api.updateProduct(editingProduct.id, payload);
        showToast('success', 'Product Updated', res.message);
      } else {
        const res = await api.createProduct(payload);
        showToast('success', 'Product Created', res.message);
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      showToast('error', 'Save Failed', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div id="admin-products-manager" className="space-y-6 animate-in fade-in text-white">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Product Catalog Management</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Add, edit, adjust inventory levels, and configure pricing.</p>
        </div>

        <button
          id="admin-add-product-btn"
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-lg shadow-orange-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filters & Search bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col md:flex-row gap-3 items-center justify-between">
        
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU, or tag..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9.5 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'All'
                ? 'bg-orange-500 text-zinc-950 font-bold'
                : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedCategory(c.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === c.name
                  ? 'bg-orange-500 text-zinc-950 font-bold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {c.name} ({c.count})
            </button>
          ))}
        </div>

      </div>

      {/* Products Table */}
      <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4 font-bold">Product</th>
                <th className="py-3.5 px-4 font-bold">Category</th>
                <th className="py-3.5 px-4 font-bold">Price</th>
                <th className="py-3.5 px-4 font-bold">Stock Inventory</th>
                <th className="py-3.5 px-4 font-bold">Rating</th>
                <th className="py-3.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    Loading product catalog...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No products matched your criteria.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    id={`admin-product-row-${product.id}`}
                    className="hover:bg-zinc-850/50 transition-colors"
                  >
                    {/* Title & Image */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="w-12 h-12 rounded-xl object-cover bg-zinc-950 border border-zinc-800 shrink-0"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="font-bold text-zinc-100 line-clamp-1">{product.title}</p>
                          <p className="text-[10px] text-zinc-500 font-mono mt-0.5">ID: {product.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {product.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white text-xs">
                        ${product.price.toFixed(2)}
                      </div>
                      {product.originalPrice && (
                        <div className="text-[10px] text-zinc-500 line-through font-mono">
                          ${product.originalPrice.toFixed(2)}
                        </div>
                      )}
                    </td>

                    {/* Stock with quick buttons */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md ${
                            product.stock <= 0
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : product.stock <= 5
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-zinc-800 text-zinc-200'
                          }`}
                        >
                          {product.stock} units
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleQuickStockUpdate(product.id, -1)}
                            className="w-5 h-5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center font-bold"
                            title="Decrease stock by 1"
                          >
                            -
                          </button>
                          <button
                            onClick={() => handleQuickStockUpdate(product.id, +5)}
                            className="w-5 h-5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center font-bold text-[10px]"
                            title="Add 5 units"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Rating */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-amber-400">★ {product.rating}</span>
                      <span className="text-[10px] text-zinc-500 ml-1">({product.reviewCount})</span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          id={`admin-edit-${product.id}`}
                          onClick={() => openEditModal(product)}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                          title="Edit product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`admin-delete-${product.id}`}
                          onClick={() => handleDeleteProduct(product.id, product.title)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          id="product-form-modal-overlay"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            id="product-form-modal-container"
            className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-white mb-1">
              {editingProduct ? 'Edit Product Details' : 'Create New Product'}
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              Enter catalog details, pricing, inventory stock, and imagery.
            </p>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AuraStudio Pro Wireless Headphones"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed feature narrative and product overview..."
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-400 mb-1">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="199.99"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white font-mono focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-400 mb-1">Original Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="249.99"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white font-mono focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-400 mb-1">Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="25"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white font-mono focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="custom">+ New Category...</option>
                  </select>
                </div>

                {category === 'custom' && (
                  <div>
                    <label className="block font-semibold text-zinc-400 mb-1">New Category Name</label>
                    <input
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      placeholder="e.g. Photography Gear"
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Primary Image URL *</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                  />
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-10 h-10 rounded-lg object-cover border border-zinc-700"
                    />
                  )}
                </div>
              </div>

              {/* Tags & Featured */}
              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-orange-500 w-4 h-4 rounded"
                  />
                  <span className="font-semibold text-zinc-200">Highlight as Featured Product</span>
                </label>
              </div>

              {/* Tag Builder */}
              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Product Tags</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tag (e.g. Wireless, Ergonomic)..."
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300 flex items-center gap-1"
                    >
                      #{t}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(t)}
                        className="text-zinc-500 hover:text-rose-400 ml-1"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Specs Builder */}
              <div>
                <label className="block font-semibold text-zinc-400 mb-1">Technical Specifications</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={specKey}
                    onChange={(e) => setSpecKey(e.target.value)}
                    placeholder="Spec Name (e.g. Battery)"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={specValue}
                      onChange={(e) => setSpecValue(e.target.value)}
                      placeholder="Spec Value (e.g. 48h)"
                      className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddSpec}
                      className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  {Object.entries(specs).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between items-center py-1 px-2 rounded-lg bg-zinc-900 text-zinc-300 text-[11px]"
                    >
                      <span>
                        <strong>{k}:</strong> {v}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSpec(k)}
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-extrabold shadow-lg shadow-orange-500/20 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
