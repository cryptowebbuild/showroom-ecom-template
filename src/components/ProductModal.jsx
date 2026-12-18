import React, { useEffect, useState } from 'react';
import { MessageCircle, Ruler, ShieldCheck, X } from 'lucide-react';
import { brand, buildWhatsAppOrderUrl, formatBDT } from '../config/brand';

export default function ProductModal({ product, onClose }) {
  const [selectedSize, setSelectedSize] = useState(brand.sizes[1] || '40');

  useEffect(() => {
    setSelectedSize(brand.sizes[1] || '40');
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isRent = product.type === 'rent';
  const isOutOfStock = Number(product.in_stock) === 0;
  const hasDiscount = Number(product.regular_price) > Number(product.discount_price);
  const waUrl = buildWhatsAppOrderUrl(product, selectedSize);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto luxury-panel rounded-t-3xl sm:rounded-3xl bg-obsidian-900 border border-gold-500/35 shadow-2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Product Image */}
          <div className="md:col-span-6 relative h-64 sm:h-80 md:h-auto md:aspect-[4/5] bg-obsidian-950">
            <img
              src={`/api/images/${encodeURIComponent(product.image_key)}`}
              alt={product.title}
              className="w-full h-full object-cover object-top"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="md:hidden absolute top-3 right-3 p-2.5 rounded-full bg-obsidian-950/85 text-white border border-white/15"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute top-3 left-3 flex gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isRent ? 'bg-amber-400 text-obsidian-950' : 'bg-emerald-400 text-obsidian-950'
                }`}
              >
                {isRent ? 'Rent • ভাড়া' : 'Buy • কেনা'}
              </span>
            </div>
          </div>

          {/* Product Details & Order Action */}
          <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-gold-400 mb-1">
                    {product.category}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {product.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="hidden md:inline-flex p-2 rounded-xl bg-obsidian-850 text-zinc-400 hover:text-white border border-zinc-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Price Box */}
              <div className="p-3.5 rounded-2xl bg-obsidian-950/90 border border-gold-500/20 flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-black text-gold-400">
                    {formatBDT(product.discount_price)}
                  </span>
                  {hasDiscount && (
                    <del className="text-sm sm:text-base text-zinc-500 font-semibold">
                      {formatBDT(product.regular_price)}
                    </del>
                  )}
                </div>
                <span
                  className={`text-xs font-bold ${
                    isOutOfStock ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                </span>
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Size Selector */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-zinc-200 inline-flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-gold-400" />
                    Select Size (সাইজ বেছে নিন):
                  </span>
                  <span className="text-gold-300 font-bold">{selectedSize}</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {brand.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                          active
                            ? 'bg-gold-400 text-obsidian-950 border-gold-300 shadow-md shadow-gold-500/20'
                            : 'bg-obsidian-850 text-zinc-300 border-zinc-700 hover:border-gold-500/40'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order CTA */}
            <div className="space-y-2.5 pt-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className={`w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-extrabold text-sm shadow-xl transition active:scale-[0.98] ${
                  isOutOfStock
                    ? 'bg-zinc-700 text-zinc-200 hover:bg-zinc-600'
                    : 'bg-[#25D366] hover:bg-[#1ebe5a] text-obsidian-950 shadow-[#25D366]/20'
                }`}
              >
                <MessageCircle className="w-5 h-5" />
                <span>
                  {isOutOfStock
                    ? 'Inquire Restock on WhatsApp'
                    : 'Order on WhatsApp'}
                </span>
              </a>
              <p className="text-[11px] text-center text-zinc-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                <span>Showroom Alteration & Trial available at {brand.name}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
