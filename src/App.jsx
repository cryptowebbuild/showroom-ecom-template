import { useEffect, useMemo, useState } from 'react';
import { brand, mapsUrl } from './config/brand.js';
import { sampleProducts } from './data/sample.js';

const taka = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
const typeLabel = (t) => (t === 'rent' ? 'ভাড়া · Rent' : 'কেনা · Buy');

function whatsappOrderUrl(product, size) {
  const message = [
    'আসসালামু আলাইকুম,',
    `আমি এই পণ্যটি অর্ডার করতে চাই:`,
    `• পণ্য: ${product.title}`,
    `• ধরন: ${product.type === 'rent' ? 'ভাড়া (Rent)' : 'কেনা (Buy)'}`,
    `• সাইজ: ${size}`,
    `• দাম: ${taka(product.discount_price)}`,
    'বিস্তারিত জানাবেন, ধন্যবাদ।',
  ].join('\n');
  return `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all'); // all | buy | rent
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('api'))))
      .then((data) => setProducts(data.products?.length ? data.products : sampleProducts))
      .catch(() => setProducts(sampleProducts))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => products.filter((p) =>
    (type === 'all' || p.type === type) &&
    (category === 'All' || p.category === category)), [products, type, category]);

  const tabs = [
    { key: 'all', label: 'All · সব' },
    { key: 'buy', label: 'Buy · কেনা' },
    { key: 'rent', label: 'Rent · ভাড়া' },
  ];

  return (
    <div className="min-h-screen bg-[var(--brand-bg)] text-[var(--brand-text)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--brand-border)] bg-[var(--brand-bg)]/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-display text-lg font-bold leading-tight tracking-wide sm:text-2xl">
              {brand.name}
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--brand-gold-soft)] sm:text-xs">
              {brand.tagline}
            </p>
          </div>
          <a
            href={`https://wa.me/${brand.whatsapp}`}
            target="_blank" rel="noreferrer"
            className="gold-gradient shrink-0 rounded-full px-4 py-2 text-sm font-bold text-black shadow-lg shadow-black/40 active:scale-95"
          >
            WhatsApp
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,162,39,0.22),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 text-center sm:pt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--brand-gold-soft)]">
            {brand.locationShort}
          </p>
          <h1 className="font-display mx-auto mt-3 max-w-2xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Dress Like Royalty
            <span className="gold-gradient bg-clip-text text-transparent"> on Your Big Day</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--brand-muted)] sm:text-lg">
            {brand.taglineBn} — শেরওয়ানি, প্রিন্স কোট, হলুদের পাঞ্জাবি, পাগড়ি ও জুতা।
            পছন্দ করুন, WhatsApp-এ অর্ডার করুন।
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="rounded-full border border-[var(--brand-border)] px-3 py-1">✓ কেনা ও ভাড়া দুটোই</span>
            <span className="rounded-full border border-[var(--brand-border)] px-3 py-1">✓ কাস্টম সাইজ</span>
            <span className="rounded-full border border-[var(--brand-border)] px-3 py-1">✓ {brand.hours}</span>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="mx-auto grid max-w-md grid-cols-3 rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)] p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setType(t.key)}
              className={`rounded-full px-2 py-2.5 text-sm font-bold transition active:scale-95 ${
                type === t.key ? 'gold-gradient text-black' : 'text-[var(--brand-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {['All', ...brand.categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                category === c
                  ? 'border-[var(--brand-gold)] bg-[var(--brand-gold)]/15 text-[var(--brand-gold-soft)]'
                  : 'border-[var(--brand-border)] text-[var(--brand-muted)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-[var(--brand-surface)]" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] px-6 py-14 text-center">
            <p className="text-lg font-semibold">এই ক্যাটাগরিতে এখন কোনো পণ্য নেই</p>
            <p className="mt-1 text-sm text-[var(--brand-muted)]">WhatsApp-এ জিজ্ঞেস করুন — নতুন কালেকশন আসছে।</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {visible.map((p, i) => (
              <article
                key={p.id}
                className="fade-up group overflow-hidden rounded-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)]"
                style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
              >
                <button onClick={() => setSelected(p)} className="block w-full text-left">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[var(--brand-surface2)]">
                    {p.image_url ? (
                      <img
                        src={p.image_url} alt={p.title} loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">👑</div>
                    )}
                    <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      p.type === 'rent' ? 'bg-black/70 text-[var(--brand-gold-soft)]' : 'gold-gradient text-black'
                    }`}>
                      {typeLabel(p.type)}
                    </span>
                    {!p.in_stock && (
                      <span className="absolute inset-x-0 bottom-0 bg-red-950/85 py-1.5 text-center text-xs font-bold text-red-200">
                        Out of Stock · স্টক শেষ
                      </span>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-gold-soft)]">
                      {p.category}
                    </p>
                    <h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold leading-snug sm:text-base">
                      {p.title}
                    </h2>
                    <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                      <span className="text-base font-extrabold text-[var(--brand-gold-soft)] sm:text-lg">
                        {taka(p.discount_price)}
                      </span>
                      {p.regular_price > p.discount_price && (
                        <span className="text-xs text-[var(--brand-muted)] line-through sm:text-sm">
                          {taka(p.regular_price)}
                        </span>
                      )}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--brand-border)] bg-[var(--brand-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">
          <p className="font-display text-2xl font-bold">{brand.name}</p>
          <p className="mt-1 text-sm text-[var(--brand-muted)]">{brand.nameBn} · {brand.taglineBn}</p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--brand-muted)]">
            📍 {brand.address}<br />{brand.addressBn}
          </p>
          <p className="mt-2 text-sm text-[var(--brand-muted)]">🕙 {brand.hours} · 📞 {brand.phoneDisplay}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={mapsUrl} target="_blank" rel="noreferrer"
              className="gold-gradient rounded-full px-6 py-3 font-bold text-black active:scale-95"
            >
              📍 Google Maps-এ দেখুন
            </a>
            <a
              href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer"
              className="rounded-full border border-[var(--brand-gold)] px-6 py-3 font-bold text-[var(--brand-gold-soft)] active:scale-95"
            >
              WhatsApp-এ কথা বলুন
            </a>
          </div>
          <p className="mt-8 text-xs text-[var(--brand-muted)]">
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer"
        aria-label="Order on WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-2xl shadow-2xl shadow-black/50 active:scale-90"
      >
        💬
      </a>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function ProductModal({ product, onClose }) {
  const [size, setSize] = useState('42');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--brand-border)] bg-[var(--brand-surface)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] bg-[var(--brand-surface2)] sm:aspect-[16/10]">
          {product.image_url
            ? <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
            : <div className="flex h-full items-center justify-center text-7xl">👑</div>}
          <button
            onClick={onClose} aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-lg font-bold text-white active:scale-90"
          >
            ✕
          </button>
          <span className="gold-gradient absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-black">
            {typeLabel(product.type)}
          </span>
        </div>

        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-gold-soft)]">
            {product.category}
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold leading-tight">{product.title}</h2>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[var(--brand-gold-soft)]">{taka(product.discount_price)}</span>
            {product.regular_price > product.discount_price && (
              <span className="text-base text-[var(--brand-muted)] line-through">{taka(product.regular_price)}</span>
            )}
            <span className="text-sm text-[var(--brand-muted)]">
              {product.type === 'rent' ? '/ ভাড়া' : ''}
            </span>
          </p>
          {product.description && (
            <p className="mt-3 leading-relaxed text-[var(--brand-muted)]">{product.description}</p>
          )}

          <p className="mt-5 text-sm font-bold">সাইজ বেছে নিন · Select Size</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {brand.sizes.map((s) => (
              <button
                key={s} onClick={() => setSize(s)}
                className={`min-w-14 rounded-2xl border px-4 py-2.5 font-bold transition active:scale-95 ${
                  size === s
                    ? 'gold-gradient border-transparent text-black'
                    : 'border-[var(--brand-border)] text-[var(--brand-muted)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {product.in_stock ? (
            <a
              href={whatsappOrderUrl(product, size)} target="_blank" rel="noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25d366] px-6 py-4 text-lg font-extrabold text-black shadow-lg shadow-black/40 active:scale-[0.98]"
            >
              💬 Order on WhatsApp · অর্ডার করুন
            </a>
          ) : (
            <div className="mt-6 rounded-2xl bg-red-950/60 px-6 py-4 text-center font-bold text-red-200">
              Out of Stock · এই পণ্যটি এখন স্টকে নেই
            </div>
          )}
          <p className="mt-3 text-center text-xs text-[var(--brand-muted)]">
            অর্ডার করলে WhatsApp-এ পণ্যের নাম, সাইজ ও দামসহ মেসেজ তৈরি হয়ে যাবে।
          </p>
        </div>
      </div>
    </div>
  );
}
