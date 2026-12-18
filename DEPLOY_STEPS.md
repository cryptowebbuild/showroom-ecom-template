# Deploying `showroom-ecom-template` to Cloudflare Pages

This project runs 100% on Cloudflare Pages (Frontend + Pages Functions + D1 SQLite + R2 Object Storage).

---

## 1. Create D1 Database & Apply `schema.sql`

```bash
# Authenticate Wrangler (first time only)
npx wrangler login

# Create the D1 database
npx wrangler d1 create showroom-ecom-db
```

Copy the returned `database_id` into `wrangler.toml`, then initialize and seed the table:

```bash
npx wrangler d1 execute showroom-ecom-db --remote --file=./schema.sql
```

---

## 2. Create R2 Bucket for Product Images

```bash
npx wrangler r2 bucket create showroom-ecom-images
```

No public bucket domain or CORS setup is required — images are served directly via `/api/images/[key]` (`functions/api/images/[key].js`).

---

## 3. Connect GitHub Repo in Cloudflare Dashboard

1. Log in to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select repository **`showroom-ecom-template`**.
3. Configure build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.

---

## 4. Add Bindings & Environment Secrets in Cloudflare Dashboard

Go to **Pages Project → Settings → Bindings** (for both **Production** and **Preview**):

- **D1 Database Binding:**
  - Variable name: `DB`
  - D1 database: `showroom-ecom-db`
- **R2 Bucket Binding:**
  - Variable name: `BUCKET`
  - R2 bucket: `showroom-ecom-images`

Go to **Pages Project → Settings → Variables and Secrets → Add** (encrypt both):

- `ADMIN_PASSWORD` = your strong shop owner password for `/admin`
- `AUTH_SECRET` = random 32+ character string (generate with `openssl rand -hex 32`)

Trigger a **Retry deployment** (or push any commit) so the new bindings and secrets take effect.

---

## 5. Reusing for Another Client in 5 Minutes

1. Edit `src/config/brand.js` (name, Bengali name, phone, WhatsApp number, showroom address, Google Maps URL, colors, categories).
2. Replace `public/seed/*` or log in to `/admin` on the new Pages site to upload live client photos directly to R2.
