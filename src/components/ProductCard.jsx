import React from 'react';
import { Eye } from 'lucide-react';
import { formatBDT } from '../config/brand';

export default function ProductCard({ product, onSelect }) {
  const isRent = product.type === 'rent';
  const isOutOfStock = Number(product.in_stock) === 0;
  const hasDiscount = Number(product.regular_price) > Number(product.discount_price);
  const savingsPct = hasDiscount
    ? Math.round(((product.regular_price - product.discount_price) / product.regular_price) * 100)
    : 0;

  return (
    <article
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className="group luxury-panel rounded-2xl overflow-hidden flex flex-col cursor-pointer hover:border-gold-400/55 transition duration-300 focus:outline-none focus:ring-2 focus:ring-gold-400"
    >
      <div className="relative aspect-[4/5] bg-obsidian-900 overflow-hidden">
        <img
          src={`/api/images/${encodeURIComponent(product.image_key)}`}
          alt={product.title}
          loading="lazy"
          className={`w-full h-full object-cover object-top transition duration-500 group-hover:scale-105 ${
            isOutOfStock ? 'opacity-55 grayscale-[35%]' : ''
          }`}
        />

        {/* Buy / Rent Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-md backdrop-blur-md border ${
              isRent
                ? 'bg-amber-500/90 text-obsidian-950 border-amber-300/60'
                : 'bg-emerald-500/90 text-obsidian-950 border-emerald-300/60'
            }`}
          >
            {isRent ? 'Rent • ভাড়া' : 'Buy • কেনা'}
          </span>
          {savingsPct > 0 && !isOutOfStock && (
            <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-obsidian-950/85 text-gold-300 border border-gold-500/35">
              -{savingsPct}%
            </span>
          )}
        </div>

        {/* Category Pill */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-obsidian-950/80 text-zinc-200 border border-white/10 backdrop-blur-md">
          {product.category}
        </span>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-obsidian-950/55 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-red-600/95 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg">
              Out of Stock • স্টক শেষ
            </span>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-1.5 absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-obsidian-950/85 text-gold-300 text-[11px] font-semibold border border-gold-500/30 opacity-0 group-hover:opacity-100 transition">
          <Eye className="w-3.5 h-3.5" />
          <span>View Details</span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2 group-hover:text-gold-300 transition">
            {product.title}
          </h3>
        </div>

        <div className="flex items-end justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg sm:text-xl font-extrabold text-gold-400">
              {formatBDT(product.discount_price)}
            </span>
            {hasDiscount && (
              <del className="text-xs sm:text-sm text-zinc-500 font-medium">
                {formatBDT(product.regular_price)}
              </del>
            )}
          </div>
          <span className="text-[11px] text-zinc-400 font-semibold whitespace-nowrap">
            Select Size →
          </span>
        </div>
      </div>
    </article>
  );
}
