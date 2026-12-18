import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Admin from './Admin.jsx';
import { brand } from './config/brand.js';
import './index.css';

// Brand colors -> CSS variables (edit colors in src/config/brand.js)
const rootStyle = document.documentElement.style;
rootStyle.setProperty('--brand-bg', brand.colors.bg);
rootStyle.setProperty('--brand-surface', brand.colors.surface);
rootStyle.setProperty('--brand-surface2', brand.colors.surface2);
rootStyle.setProperty('--brand-gold', brand.colors.gold);
rootStyle.setProperty('--brand-gold-soft', brand.colors.goldSoft);
rootStyle.setProperty('--brand-text', brand.colors.text);
rootStyle.setProperty('--brand-muted', brand.colors.muted);
rootStyle.setProperty('--brand-border', brand.colors.border);
document.title = `${brand.name} — ${brand.tagline}`;

const isAdmin = window.location.pathname.replace(/\/$/, '') === '/admin';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>{isAdmin ? <Admin /> : <App />}</React.StrictMode>,
);
