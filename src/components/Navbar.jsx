import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Phone, ShieldCheck, Store } from 'lucide-react';
import { brand } from '../config/brand';

export default function Navbar({ isAdminRoute = false, totalCount = null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-obsidian-950/92 backdrop-blur-xl">
      <div className="bg-obsidian-900/95 border-b border-gold-500/15 px-3 py-1.5 text-center text-[11px] sm:text-xs text-zinc-300 font-medium">
        <span className="text-gold-300 font-semibold">{brand.bengaliName}</span>
        <span className="mx-2 text-gold-500/50">•</span>
        <span>{brand.bengaliTagline}</span>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-3 min-w-0 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400/25 via-obsidian-800 to-obsidian-950 border border-gold-400/50 flex items-center justify-center flex-shrink-0 shadow-lg shadow-gold-500/10">
            <Crown className="w-5 h-5 text-gold-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-lg font-bold tracking-wider gold-shimmer-text truncate">
                {brand.name}
              </span>
              {totalCount !== null && (
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gold-500/10 text-gold-300 border border-gold-500/25">
                  {totalCount} Items
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 truncate">
              {brand.bengaliName} • New Elephant Road, Dhaka
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!isAdminRoute ? (
            <>
              <a
                href={`tel:${brand.phone.replace(/-/g, '')}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gold-500/25 bg-obsidian-850 hover:border-gold-400/50 text-xs font-semibold text-zinc-200 transition"
              >
                <Phone className="w-3.5 h-3.5 text-gold-400" />
                <span>{brand.phone}</span>
              </a>
              <a
                href={`https://wa.me/${brand.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 text-obsidian-950 font-bold text-xs shadow-lg shadow-gold-500/15 hover:brightness-110 transition active:scale-95"
              >
                <span>WhatsApp</span>
              </a>
              <Link
                to="/admin"
                aria-label="Shop Admin Panel"
                className="inline-flex items-center justify-center p-2 rounded-xl border border-zinc-800 bg-obsidian-900 text-zinc-400 hover:text-gold-300 hover:border-gold-500/35 transition"
                title="Admin Panel"
              >
                <ShieldCheck className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-500/30 bg-obsidian-850 text-gold-300 hover:bg-obsidian-800 text-xs font-semibold transition"
            >
              <Store className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
