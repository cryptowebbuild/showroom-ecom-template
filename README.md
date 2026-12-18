# Showroom E-Commerce Template

Reusable, production-ready full-stack showroom e-commerce app for
**Cloudflare Pages + Pages Functions + D1 + R2**. Demo brand:
**Sadia Wedding Shop** (Elephant Road, Dhaka — sherwani, panjabi &
groom attire, buy & rent).

## Reuse for a new client (5 minutes)

Edit **one file** — `src/config/brand.js` — name, WhatsApp number,
address, colors, categories, sizes. Everything else stays the same.

## Features

- **Storefront `/`** — luxury mobile-first UI (obsidian + royal gold,
  Bengali + English), All / Buy (কেনা) / Rent (ভাড়া) tabs, category
  chips, product cards with strikethrough regular price + discount
  price in ৳, detail modal with size selector (38/40/42/44/Custom)
  and **Order on WhatsApp** with a pre-filled Bengali message
  (product, type, size, price). Footer with address + Google Maps.
- **Admin `/admin`** — phone-friendly. Password login
  (`env.ADMIN_PASSWORD`) with a signed `HttpOnly; SameSite=Strict`
  session cookie (HMAC-SHA256, `env.AUTH_SECRET`). Add products with
  client-side image compression (max 1200px WebP/JPEG), edit,
  toggle stock, delete (also deletes the R2 image).

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| API | Cloudflare Pages Functions (`functions/api/...`) |
| Database | Cloudflare D1 (`DB` binding), `schema.sql` + 4 seed products |
| Images | Cloudflare R2 (`BUCKET` binding), served via `GET /api/images/[key]` — no public R2 domain needed |

## API

| Route | Auth | Purpose |
|---|---|---|
| `GET /api/products` | public | list products |
| `POST /api/products` | admin | create (multipart with image, or JSON) |
| `PUT /api/products/:id` | admin | edit (optional new image) |
| `PATCH /api/products/:id` | admin | stock toggle `{ "in_stock": true }` |
| `DELETE /api/products/:id` | admin | delete product + R2 image |
| `POST /api/auth/login` | — | password → signed session cookie |
| `POST /api/auth/logout` | — | clear cookie |
| `GET /api/auth/me` | — | session check |
| `GET /api/images/:key` | public | serve R2 image |

Security: write endpoints verify the signed cookie (401 otherwise),
all SQL is parameterized (`prepare(...).bind(...)`), uploads are
validated (JPEG/PNG/WebP only, max 5MB), secrets live only in
Cloudflare environment variables.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # set local ADMIN_PASSWORD / AUTH_SECRET
npm run build
npm run db:local                 # apply schema + seed to local D1
npm run pages:dev                # full stack at http://localhost:8788
```

`npm run dev` runs the frontend alone (sample products are shown
when the API is unreachable).

## Deploy

See **[DEPLOY_STEPS.md](./DEPLOY_STEPS.md)**.
