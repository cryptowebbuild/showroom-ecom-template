# Deploy Steps — Showroom E-Commerce (Cloudflare Pages + D1 + R2)

Two ways: **A) Dashboard + GitHub** (recommended, auto-deploys on push)
or **B) Wrangler CLI**.

---

## A) Dashboard + GitHub

1. **Create the database** — Cloudflare Dashboard → **Storage & Databases → D1** →
   **Create database** → name: `showroom-ecom-db` → Create.
   Open it → **Console** → paste the contents of `schema.sql` → **Execute**
   (creates the table + 4 seed products).
2. **Create the image bucket** — Dashboard → **Storage & Databases → R2** →
   **Create bucket** → name: `showroom-ecom-images` → Create.
3. **Create the Pages project** — Dashboard → **Workers & Pages** →
   **Create** → **Pages** → **Connect to Git** → select the
   `showroom-ecom-template` repository → production branch `main`.
4. **Build settings** — Framework preset: **None** (or Vite) ·
   Build command: `npm run build` · Build output directory: `dist`.
5. **Bindings** — after first deploy: project → **Settings → Bindings** →
   **Add → D1 database**: variable name `DB`, database `showroom-ecom-db` →
   **Add → R2 bucket**: variable name `BUCKET`, bucket `showroom-ecom-images`.
   Add the same bindings for **Preview** too if you use preview deploys.
6. **Secrets** — project → **Settings → Variables and Secrets** → add
   (type **Secret**):
   - `ADMIN_PASSWORD` — the password the shop owner types at `/admin`
   - `AUTH_SECRET` — any long random string (e.g. 40+ characters)
7. **Redeploy** — project → **Deployments** → **Retry deployment**
   (bindings/secrets apply to new deployments).
8. Open `https://<project>.pages.dev` for the shop and
   `https://<project>.pages.dev/admin` for the admin panel.

## B) Wrangler CLI

```bash
npm install
npx wrangler login

# 1) D1 database (copy the database_id it prints into wrangler.toml)
npx wrangler d1 create showroom-ecom-db
npm run db:remote            # applies schema.sql + seed to remote D1

# 2) R2 bucket
npx wrangler r2 bucket create showroom-ecom-images

# 3) Pages project + first deploy
npx wrangler pages project create showroom-ecom-template --production-branch main
npm run deploy

# 4) Secrets (you will be prompted for each value)
npx wrangler pages secret put ADMIN_PASSWORD --project-name showroom-ecom-template
npx wrangler pages secret put AUTH_SECRET    --project-name showroom-ecom-template

# 5) Redeploy so bindings + secrets take effect
npm run deploy
```

> Bindings (`DB`, `BUCKET`) come from `wrangler.toml` on CLI deploys.
> If you deploy from the Dashboard/Git instead, set the bindings in
> **Settings → Bindings** as in step A5 — Dashboard settings win over
> `wrangler.toml` for Git-connected projects.

## New client checklist (5 minutes)

1. Edit `src/config/brand.js` (name, WhatsApp, address, colors).
2. Update `<title>`/description in `index.html`.
3. Create fresh D1 + R2 + Pages project (steps above), set new secrets.
4. Owner logs in at `/admin`, deletes seed products, adds real ones
   with photos from their phone.
