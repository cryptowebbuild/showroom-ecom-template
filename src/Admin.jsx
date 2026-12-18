import { useCallback, useEffect, useRef, useState } from 'react';
import { brand } from './config/brand.js';

const taka = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
const emptyForm = {
  title: '', type: 'buy', category: brand.categories[0],
  regular_price: '', discount_price: '', description: '',
};

// Compress/resize in the browser: max 1200px, WebP (JPEG fallback).
async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.82));
  if (blob && blob.type === 'image/webp') {
    return new File([blob], 'product.webp', { type: 'image/webp' });
  }
  const jpeg = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return new File([jpeg], 'product.jpg', { type: 'image/jpeg' });
}

export default function Admin() {
  const [auth, setAuth] = useState(null); // null=checking, true/false
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const loadProducts = useCallback(async () => {
    const r = await fetch('/api/products');
    if (r.ok) setProducts((await r.json()).products || []);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setAuth(Boolean(d.authenticated)))
      .catch(() => setAuth(false));
  }, []);

  useEffect(() => { if (auth) loadProducts(); }, [auth, loadProducts]);

  async function login(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Login failed');
      setPassword('');
      setAuth(true);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuth(false);
    setProducts([]);
  }

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
    setImageFile(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  }

  function startEdit(p) {
    setEditing(p);
    setForm({
      title: p.title, type: p.type, category: p.category,
      regular_price: p.regular_price, discount_price: p.discount_price,
      description: p.description || '',
    });
    setPreview(p.image_url || '');
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onPickImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImage(file);
      setImageFile(compressed);
      setPreview(URL.createObjectURL(compressed));
    } catch {
      setError('ছবিটি পড়া যায়নি। অন্য ছবি বেছে নিন।');
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      if (imageFile) body.append('image', imageFile);
      const r = await fetch(editing ? `/api/products/${editing.id}` : '/api/products', {
        method: editing ? 'PUT' : 'POST',
        body,
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 401) { setAuth(false); throw new Error('Session শেষ — আবার login করুন।'); }
      if (!r.ok) throw new Error(data.error || 'Save failed');
      setMessage(editing ? '✓ পণ্য আপডেট হয়েছে' : '✓ নতুন পণ্য যোগ হয়েছে');
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  async function toggleStock(p) {
    const r = await fetch(`/api/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ in_stock: !p.in_stock }),
    });
    if (r.status === 401) return setAuth(false);
    if (r.ok) loadProducts();
  }

  async function remove(p) {
    if (!window.confirm(`"${p.title}" মুছে ফেলবেন? ছবিসহ সব মুছে যাবে।`)) return;
    const r = await fetch(`/api/products/${p.id}`, { method: 'DELETE' });
    if (r.status === 401) return setAuth(false);
    if (r.ok) { setMessage('✓ পণ্য মুছে ফেলা হয়েছে'); loadProducts(); }
  }

  const inputCls = 'w-full rounded-2xl border border-[var(--brand-border)] bg-[var(--brand-bg)] px-4 py-3 text-[var(--brand-text)] outline-none focus:border-[var(--brand-gold)]';
  const labelCls = 'mb-1.5 block text-sm font-bold';

  if (auth === null) {
    return <div className="flex min-h-screen items-center justify-center text-[var(--brand-muted)]">Loading…</div>;
  }

  if (!auth) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <form onSubmit={login} className="w-full max-w-sm rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] p-6">
          <p className="font-display text-center text-2xl font-bold">{brand.name}</p>
          <p className="mt-1 text-center text-sm text-[var(--brand-muted)]">Admin Panel · অ্যাডমিন লগইন</p>
          <label className={`${labelCls} mt-6`}>Password · পাসওয়ার্ড</label>
          <input
            type="password" required autoFocus value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls} placeholder="••••••••"
          />
          {error && <p className="mt-3 rounded-xl bg-red-950/60 px-3 py-2 text-sm text-red-200">{error}</p>}
          <button disabled={busy} className="gold-gradient mt-5 w-full rounded-2xl py-3.5 font-extrabold text-black active:scale-[0.98] disabled:opacity-50">
            {busy ? 'Checking…' : 'Login · লগইন করুন'}
          </button>
          <a href="/" className="mt-4 block text-center text-sm text-[var(--brand-muted)]">← দোকানে ফিরে যান</a>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 pb-16">
      <header className="flex items-center justify-between py-5">
        <div>
          <p className="font-display text-xl font-bold">{brand.name}</p>
          <p className="text-xs uppercase tracking-widest text-[var(--brand-gold-soft)]">Admin Panel</p>
        </div>
        <div className="flex gap-2">
          <a href="/" className="rounded-full border border-[var(--brand-border)] px-4 py-2 text-sm font-bold">দোকান দেখুন</a>
          <button onClick={logout} className="rounded-full border border-red-900 px-4 py-2 text-sm font-bold text-red-300">Logout</button>
        </div>
      </header>

      {message && <p className="mb-4 rounded-2xl bg-emerald-950/70 px-4 py-3 font-semibold text-emerald-200">{message}</p>}
      {error && <p className="mb-4 rounded-2xl bg-red-950/70 px-4 py-3 font-semibold text-red-200">{error}</p>}

      {/* Add / Edit form */}
      <form onSubmit={submit} className="rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5">
        <h2 className="text-lg font-extrabold">
          {editing ? `✏️ Edit: ${editing.title}` : '➕ নতুন পণ্য যোগ করুন · Add Product'}
        </h2>

        <div className="mt-4">
          <label className={labelCls}>ছবি · Product Image</label>
          <button
            type="button" onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-4 rounded-2xl border border-dashed border-[var(--brand-border)] bg-[var(--brand-bg)] p-3 text-left active:scale-[0.99]"
          >
            {preview
              ? <img src={preview} alt="" className="h-20 w-16 rounded-xl object-cover" />
              : <span className="flex h-20 w-16 items-center justify-center rounded-xl bg-[var(--brand-surface2)] text-3xl">📷</span>}
            <span className="text-sm text-[var(--brand-muted)]">
              <span className="block font-bold text-[var(--brand-text)]">ছবি বেছে নিন</span>
              মোবাইলের ছবি অটোমেটিক ছোট হয়ে আপলোড হবে
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPickImage} />
        </div>

        <div className="mt-4">
          <label className={labelCls}>পণ্যের নাম · Title</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputCls} placeholder="যেমন: Royal Ivory Sherwani" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>ধরন · Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputCls}>
              <option value="buy">কেনা · Buy</option>
              <option value="rent">ভাড়া · Rent</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>ক্যাটাগরি · Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
              {brand.categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>আসল দাম ৳ · Regular Price</label>
            <input required type="number" min="0" inputMode="numeric" value={form.regular_price}
              onChange={(e) => setForm({ ...form, regular_price: e.target.value })} className={inputCls} placeholder="15000" />
          </div>
          <div>
            <label className={labelCls}>অফার দাম ৳ · Discount Price</label>
            <input required type="number" min="0" inputMode="numeric" value={form.discount_price}
              onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className={inputCls} placeholder="8500" />
          </div>
        </div>

        <div className="mt-4">
          <label className={labelCls}>বিবরণ · Description</label>
          <textarea rows="3" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputCls} placeholder="কাপড়, কাজ, সাথে কী কী আছে…" />
        </div>

        <div className="mt-5 flex gap-3">
          <button disabled={busy} className="gold-gradient flex-1 rounded-2xl py-3.5 font-extrabold text-black active:scale-[0.98] disabled:opacity-50">
            {busy ? 'Saving…' : editing ? '✓ আপডেট করুন' : '✓ পণ্য যোগ করুন'}
          </button>
          {editing && (
            <button type="button" onClick={resetForm} className="rounded-2xl border border-[var(--brand-border)] px-5 font-bold">
              বাতিল
            </button>
          )}
        </div>
      </form>

      {/* Product list */}
      <h2 className="mt-8 text-lg font-extrabold">সব পণ্য · All Products ({products.length})</h2>
      <div className="mt-3 space-y-3">
        {products.map((p) => (
          <div key={p.id} className="flex gap-3 rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] p-3">
            {p.image_url
              ? <img src={p.image_url} alt="" className="h-24 w-20 shrink-0 rounded-2xl object-cover" />
              : <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-surface2)] text-3xl">👑</div>}
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{p.title}</p>
              <p className="text-xs text-[var(--brand-muted)]">
                {p.type === 'rent' ? 'ভাড়া' : 'কেনা'} · {p.category} · {taka(p.discount_price)}
                {p.regular_price > p.discount_price && <span className="line-through"> {taka(p.regular_price)}</span>}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button onClick={() => startEdit(p)}
                  className="rounded-full border border-[var(--brand-gold)] px-3.5 py-1.5 text-sm font-bold text-[var(--brand-gold-soft)] active:scale-95">
                  ✏️ Edit
                </button>
                <button onClick={() => toggleStock(p)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold active:scale-95 ${
                    p.in_stock ? 'bg-emerald-900/70 text-emerald-200' : 'bg-red-950/80 text-red-200'
                  }`}>
                  {p.in_stock ? '✓ In Stock' : '✕ Out of Stock'}
                </button>
                <button onClick={() => remove(p)}
                  className="rounded-full border border-red-900 px-3.5 py-1.5 text-sm font-bold text-red-300 active:scale-95">
                  🗑 Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <p className="rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 py-10 text-center text-[var(--brand-muted)]">
            এখনো কোনো পণ্য নেই — উপরের ফর্ম থেকে প্রথম পণ্য যোগ করুন।
          </p>
        )}
      </div>
    </div>
  );
}
