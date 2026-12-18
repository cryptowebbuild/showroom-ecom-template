-- Showroom E-Commerce template — Cloudflare D1 schema + seed
-- Apply: wrangler d1 execute showroom-ecom-db --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS products (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT    NOT NULL,
  type           TEXT    NOT NULL CHECK (type IN ('buy', 'rent')),
  category       TEXT    NOT NULL,
  regular_price  INTEGER NOT NULL DEFAULT 0,
  discount_price INTEGER NOT NULL DEFAULT 0,
  description    TEXT    NOT NULL DEFAULT '',
  image_key      TEXT,
  image_url      TEXT,
  in_stock       INTEGER NOT NULL DEFAULT 1 CHECK (in_stock IN (0, 1)),
  created_at     TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_type_category ON products (type, category);

-- Seed products (demo). image_url points at bundled seed artwork;
-- products added from /admin store image_key (R2) instead.
INSERT INTO products (title, type, category, regular_price, discount_price, description, image_url, in_stock)
SELECT 'Royal Ivory Embroidered Sherwani', 'rent', 'Sherwani', 15000, 8500,
       'হাতে করা সোনালি জরির কাজ, প্রিমিয়াম আইভরি কাপড়। পাগড়ি ও মালাসহ সম্পূর্ণ সেট ভাড়া পাওয়া যায়।',
       '/seed/sherwani-ivory.svg', 1
WHERE NOT EXISTS (SELECT 1 FROM products WHERE title = 'Royal Ivory Embroidered Sherwani');

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_url, in_stock)
SELECT 'Maroon Velvet Prince Coat', 'buy', 'Prince Coat', 12500, 8990,
       'গাঢ় মেরুন ভেলভেট, সোনালি বোতাম ও নিখুঁত ফিটিং। বিয়ে ও রিসেপশনের জন্য রাজকীয় লুক।',
       '/seed/prince-coat-maroon.svg', 1
WHERE NOT EXISTS (SELECT 1 FROM products WHERE title = 'Maroon Velvet Prince Coat');

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_url, in_stock)
SELECT 'Holud Special Yellow Panjabi', 'buy', 'Holud Panjabi', 4500, 2990,
       'হলুদের জন্য উজ্জ্বল হলুদ পাঞ্জাবি, আরামদায়ক সুতি কাপড় ও সুন্দর গলার কাজ।',
       '/seed/holud-panjabi.svg', 1
WHERE NOT EXISTS (SELECT 1 FROM products WHERE title = 'Holud Special Yellow Panjabi');

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_url, in_stock)
SELECT 'Kids Sherwani Set with Pagri', 'rent', 'Kids', 6000, 3500,
       'ছোটদের জন্য শেরওয়ানি, পাগড়ি ও জুতার সম্পূর্ণ সেট। বাবার সাথে ম্যাচিং লুকের জন্য পারফেক্ট।',
       '/seed/kids-sherwani.svg', 1
WHERE NOT EXISTS (SELECT 1 FROM products WHERE title = 'Kids Sherwani Set with Pagri');
