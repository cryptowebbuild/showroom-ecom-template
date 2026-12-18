import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import { brand } from '../config/brand';
import { fetchProducts } from '../utils/api';

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const items = await fetchProducts();
        if (!ignore) setProducts(items);
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load showroom catalog');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchType = selectedType === 'all' || p.type === selectedType;
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchType && matchCategory;
    });
  }, [products, selectedType, selectedCategory]);

  const categoryOptions = ['All', ...brand.categories];

  return (
    <div className="min-h-screen flex flex-col bg-obsidian-950 text-zinc-100">
      <Navbar totalCount={products.length} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6 sm:pt-8">
        {/* Luxury Hero Banner */}
        <section className="luxury-panel rounded-3xl p-6 sm:p-10 mb-6 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gold-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{brand.badge}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              <span className="gold-shimmer-text">{brand.name}</span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              {brand.tagline}. Select your preferred attire, choose your size (38–44 or Custom), and book directly via WhatsApp.
            </p>
          </div>

          {/* Primary Buy / Rent Toggle Tabs */}
          <div
            role="tablist"
            aria-label="Purchase or Rent filter"
            className="relative z-10 inline-flex p-1 mt-6 rounded-2xl bg-obsidian-950/95 border border-gold-500/25 gap-1"
          >
            {brand.types.map((t) => {
              const active = selectedType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedType(t.id)}
                  className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                    active
                      ? 'bg-gradient-to-r from-gold-400 to-gold-600 text-obsidian-950 shadow-md'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {t.id === 'all' ? 'All' : `${t.label} (${t.bengali})`}
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Filter Chips */}
        <section className="mb-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categoryOptions.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition ${
                    active
                      ? 'bg-gold-400/15 text-gold-300 border-gold-400'
                      : 'bg-obsidian-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="luxury-panel rounded-2xl overflow-hidden animate-pulse h-96 bg-obsidian-900"
              />
            ))}
          </div>
        ) : error ? (
          <div className="luxury-panel rounded-2xl p-8 text-center text-red-300 border-red-500/30">
            <p className="font-semibold">{error}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="luxury-panel rounded-2xl p-10 text-center space-y-3">
            <p className="text-zinc-300 font-semibold">
              No attire found for this filter combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedType('all');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-gold-400/15 text-gold-300 border border-gold-400/40 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setActiveProduct}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </div>
  );
}
