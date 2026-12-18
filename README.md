# Showroom E-Commerce Template (Cloudflare Pages + D1 + R2)

Lightweight, reusable full-stack e-commerce showroom template built with **React + Vite + Tailwind CSS**, **Cloudflare Pages Functions**, **Cloudflare D1 (SQLite)**, and **Cloudflare R2** image storage.

Configured by default for **Sadia Wedding Shop** (Elephant Road, Dhaka — Bridal Sherwani, Panjabi & Groom Attire, Buy & Rent). Edit `src/config/brand.js` to rebrand for any new client in minutes.

## Features
- **Public Storefront (`/`)**: All / Buy (`কেনা`) / Rent (`ভাড়া`) toggle tabs, category chips, BDT pricing (`৳`), product detail modal with size selector (`38`, `40`, `42`, `44`, `Custom`), pre-filled Bengali WhatsApp booking link, and Showroom location footer + Google Maps CTA.
- **Mobile-First Admin (`/admin`)**: Password login protected by `ADMIN_PASSWORD` + Web Crypto HMAC-SHA256 `HttpOnly` `SameSite=Strict` cookies (`AUTH_SECRET`), client-side max-1200px image compression, R2 upload (`<= 5MB`, JPEG/PNG/WebP), instant Edit / Stock Toggle / Delete (cleans up both D1 and R2).
- **Security**: Middleware auth verification on all write endpoints (`/api/products`, `/api/upload`), parameterized D1 SQL statements, and file signature validation.

## Quick Local Run

```bash
npm install
cp .dev.vars.example .dev.vars   # set local ADMIN_PASSWORD and AUTH_SECRET
npm run db:init:local
npm run build
npm run pages:dev
```

See [DEPLOY_STEPS.md](./DEPLOY_STEPS.md) for Cloudflare production setup.
