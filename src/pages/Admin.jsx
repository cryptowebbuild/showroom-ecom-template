import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  PackageCheck,
  PackageX,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { brand, formatBDT } from '../config/brand';
import {
  checkAdminSession,
  createProduct,
  deleteProduct,
  fetchProducts,
  loginAdmin,
  logoutAdmin,
  updateProduct,
  uploadProductImage,
} from '../utils/api';
import { compressImageForUpload } from '../utils/imageCompress';

const INITIAL_FORM = {
  title: '',
  type: 'buy',
  category: brand.categories[0] || 'Sherwani',
  regular_price: '',
  discount_price: '',
  description: '',
  image_key: '',
  in_stock: 1,
};

export default function Admin() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [products, setProducts] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [compressInfo, setCompressInfo] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoadingList(true);
    try {
      const items = await fetchProducts();
      setProducts(items);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const res = await checkAdminSession();
        if (!ignore && res.authenticated) {
          setAuthenticated(true);
          loadProducts();
        }
      } catch {
        // Stay on login screen
      } finally {
        if (!ignore) setAuthChecked(true);
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [loadProducts]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await loginAdmin(password);
      setAuthenticated(true);
      setPassword('');
      await loadProducts();
    } catch (err) {
      setLoginError(err.message || 'Incorrect password');
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await logoutAdmin();
    setAuthenticated(false);
    setProducts([]);
    resetForm();
  }

  function resetForm() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setSelectedFile(null);
    setPreviewUrl('');
    setCompressInfo('');
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg({ type: '', text: '' });

    try {
      const compressed = await compressImageForUpload(file, 1200, 0.82);
      if (compressed.size > 5 * 1024 * 1024) {
        setStatusMsg({ type: 'error', text: 'Compressed image still exceeds 5MB limit.' });
        return;
      }
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(compressed);
      setPreviewUrl(URL.createObjectURL(compressed));
      setCompressInfo(
        `Ready: ${(compressed.size / 1024).toFixed(0)} KB (${compressed.type.replace('image/', '').toUpperCase()})`
      );
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!editingId && !selectedFile && !form.image_key) {
      setStatusMsg({ type: 'error', text: 'Please select a product photo first.' });
      return;
    }

    setSaving(true);
    try {
      let imageKey = form.image_key;
      if (selectedFile) {
        const uploaded = await uploadProductImage(selectedFile);
        imageKey = uploaded.key;
      }

      const payload = {
        title: form.title.trim(),
        type: form.type,
        category: form.category,
        regular_price: Number(form.regular_price),
        discount_price: Number(form.discount_price),
        description: form.description.trim(),
        image_key: imageKey,
        in_stock: Number(form.in_stock) === 0 ? 0 : 1,
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        setStatusMsg({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await createProduct(payload);
        setStatusMsg({ type: 'success', text: 'Product published to showroom.' });
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
      }
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      type: p.type,
      category: p.category,
      regular_price: String(p.regular_price),
      discount_price: String(p.discount_price),
      description: p.description || '',
      image_key: p.image_key,
      in_stock: Number(p.in_stock),
    });
    setSelectedFile(null);
    setPreviewUrl(`/api/images/${encodeURIComponent(p.image_key)}`);
    setCompressInfo('Using current photo (choose another to replace)');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleToggleStock(p) {
    setStatusMsg({ type: '', text: '' });
    try {
      const nextStock = Number(p.in_stock) === 1 ? 0 : 1;
      await updateProduct(p.id, { in_stock: nextStock });
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, in_stock: nextStock } : item))
      );
    } catch (err) {
      if (err.status === 401) setAuthenticated(false);
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  async function handleDelete(p) {
    if (!window.confirm(`Delete "${p.title}"? This removes it from database and R2 storage.`)) {
      return;
    }
    setStatusMsg({ type: '', text: '' });
    try {
      await deleteProduct(p.id);
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      if (editingId === p.id) resetForm();
      setStatusMsg({ type: 'success', text: 'Product and image deleted.' });
    } catch (err) {
      if (err.status === 401) setAuthenticated(false);
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-obsidian-950 text-zinc-100">
      <Navbar isAdminRoute />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8">
        {!authChecked ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
          </div>
        ) : !authenticated ? (
          <section className="max-w-md mx-auto mt-6 luxury-panel rounded-3xl p-6 sm:p-8">
            <div className="w-12 h-12 rounded-2xl bg-gold-500/15 border border-gold-400/35 flex items-center justify-center text-gold-400 mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-1">
              Showroom Admin Login
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mb-6">
              Sign in to add products, change Buy/Rent prices, and manage stock on {brand.name}.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3.5 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-white text-sm"
                />
              </div>

              {loginError && (
                <p className="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-3 py-2.5">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 text-obsidian-950 font-extrabold text-sm shadow-lg hover:brightness-110 transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Unlock Dashboard</span>
              </button>
            </form>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Inventory Manager
                </h1>
                <p className="text-xs text-zinc-400">
                  {products.length} total items • Tap any card button below
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-700 bg-obsidian-900 hover:bg-obsidian-800 text-xs font-semibold text-zinc-300"
              >
                <LogOut className="w-4 h-4 text-gold-400" />
                <span>Logout</span>
              </button>
            </div>

            {statusMsg.text && (
              <div
                className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border ${
                  statusMsg.type === 'error'
                    ? 'bg-red-500/10 text-red-300 border-red-500/30'
                    : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Add / Edit Product Form */}
            <section className="luxury-panel rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  {editingId ? (
                    <>
                      <Edit3 className="w-4 h-4 text-gold-400" /> Edit Product #{editingId}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-gold-400" /> Add New Product
                    </>
                  )}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg border border-zinc-700"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                {/* Mobile-Friendly Image Upload */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-3.5 rounded-2xl bg-obsidian-950 border border-dashed border-gold-500/35">
                  <div className="w-24 h-28 rounded-xl bg-obsidian-900 border border-zinc-800 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <ImagePlus className="w-7 h-7 text-zinc-500" />
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-obsidian-800 hover:bg-obsidian-850 border border-gold-500/30 text-xs font-bold text-gold-300 cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>{previewUrl ? 'Change Photo' : 'Upload Photo (Auto-Compress)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-zinc-400">
                      {compressInfo || 'Max 1200px WebP/JPEG • Up to 5MB'}
                    </p>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Royal Velvet Zardosi Sherwani"
                    className="w-full px-3.5 py-3 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-sm text-white"
                  />
                </div>

                {/* Type + Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Type (Buy / Rent) *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'buy', label: 'Buy (কেনা)' },
                        { id: 'rent', label: 'Rent (ভাড়া)' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setForm({ ...form, type: opt.id })}
                          className={`py-3 rounded-xl text-xs font-bold border transition ${
                            form.type === opt.id
                              ? 'bg-gold-400 text-obsidian-950 border-gold-300'
                              : 'bg-obsidian-950 text-zinc-300 border-zinc-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3.5 py-3 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-sm text-white"
                    >
                      {brand.categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Prices */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Regular Price (৳) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.regular_price}
                      onChange={(e) => setForm({ ...form, regular_price: e.target.value })}
                      placeholder="18000"
                      className="w-full px-3.5 py-3 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Discount Price (৳) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.discount_price}
                      onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                      placeholder="14500"
                      className="w-full px-3.5 py-3 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Fabric details, embroidery, included pagri/shawl..."
                    className="w-full px-3.5 py-3 rounded-xl bg-obsidian-950 border border-zinc-700 focus:border-gold-400 focus:outline-none text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-gold-400 to-gold-600 text-obsidian-950 font-extrabold text-sm shadow-lg hover:brightness-110 transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Publish Product'}</span>
                </button>
              </form>
            </section>

            {/* Product List */}
            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-white">All Showroom Products</h2>

              {loadingList ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 text-gold-400 animate-spin" />
                </div>
              ) : (
                products.map((p) => {
                  const inStock = Number(p.in_stock) === 1;
                  return (
                    <div
                      key={p.id}
                      className="luxury-panel rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={`/api/images/${encodeURIComponent(p.image_key)}`}
                          alt={p.title}
                          className="w-16 h-20 rounded-xl object-cover object-top bg-obsidian-900 border border-zinc-800 flex-shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.type === 'rent'
                                  ? 'bg-amber-400 text-obsidian-950'
                                  : 'bg-emerald-400 text-obsidian-950'
                              }`}
                            >
                              {p.type === 'rent' ? 'Rent' : 'Buy'}
                            </span>
                            <span className="text-[11px] text-zinc-400 font-semibold">
                              {p.category}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                inStock
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-red-500/15 text-red-300 border border-red-500/30'
                              }`}
                            >
                              {inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-white truncate">{p.title}</h3>
                          <div className="flex items-baseline gap-2 text-xs">
                            <span className="font-extrabold text-gold-400">
                              {formatBDT(p.discount_price)}
                            </span>
                            <del className="text-zinc-500">{formatBDT(p.regular_price)}</del>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-obsidian-850 hover:bg-obsidian-800 border border-zinc-700 text-xs font-semibold text-white"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStock(p)}
                          className={`inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border text-xs font-semibold ${
                            inStock
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                        >
                          {inStock ? (
                            <>
                              <PackageX className="w-3.5 h-3.5" />
                              <span>Stock Out</span>
                            </>
                          ) : (
                            <>
                              <PackageCheck className="w-3.5 h-3.5" />
                              <span>Restock</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
