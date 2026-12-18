import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Navigation, Phone, ShieldCheck } from 'lucide-react';
import { brand } from '../config/brand';

export default function Footer() {
  return (
    <footer className="border-t border-gold-500/20 bg-obsidian-950/95 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="luxury-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-400">
              <MapPin className="w-4 h-4" />
              <span>Showroom Location</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              {brand.name} — {brand.bengaliName}
            </h3>
            <p className="text-sm text-zinc-200 font-medium leading-relaxed">{brand.address}</p>
            <p className="text-xs text-zinc-400">{brand.bengaliAddress}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gold-400" />
                {brand.phone} / {brand.secondaryPhone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gold-400" />
                {brand.hours}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <a
              href={brand.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-gold-400 to-gold-600 text-obsidian-950 font-extrabold text-sm shadow-lg shadow-gold-500/20 hover:brightness-110 transition active:scale-95"
            >
              <Navigation className="w-4 h-4" />
              <span>Google Maps</span>
            </a>
            <a
              href={`tel:${brand.phone.replace(/-/g, '')}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-gold-500/30 bg-obsidian-850 hover:bg-obsidian-800 text-white font-semibold text-sm transition"
            >
              <Phone className="w-4 h-4 text-gold-400" />
              <span>Call Showroom</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {brand.name} • All Rights Reserved.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-gold-300 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Shop Owner Admin (/admin)</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
