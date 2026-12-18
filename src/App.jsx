import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { brand } from './config/brand';
import Storefront from './pages/Storefront';
import Admin from './pages/Admin';

export default function App() {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-gold', brand.colors.goldPrimary);
    root.style.setProperty('--brand-gold-light', brand.colors.goldLight);
    root.style.setProperty('--brand-gold-dark', brand.colors.goldDark);
    document.title = `${brand.name} | ${brand.tagline}`;
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Storefront />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
