CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('buy', 'rent')),
  category TEXT NOT NULL,
  regular_price INTEGER NOT NULL,
  discount_price INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_key TEXT NOT NULL,
  in_stock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON products(in_stock);

-- Seed 4 sample products only if table is empty
INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
SELECT
  'Royal Maroon Velvet Zardosi Sherwani Set',
  'rent',
  'Sherwani',
  8500,
  6500,
  'Handcrafted deep maroon velvet sherwani with antique gold zardosi embroidery, matching velvet pagri, and pearl mala. Includes complimentary custom alteration fitting.',
  'seed-sherwani-maroon.webp',
  1
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
SELECT
  'Pearl Ivory Zardosi Groom Sherwani & Maroon Shawl',
  'buy',
  'Sherwani',
  26000,
  21500,
  'Signature off-white & silver stone-work sherwani paired with a gold-bordered royal maroon velvet bridal shawl and matching pagri.',
  'seed-sherwani-ivory.webp',
  1
WHERE (SELECT COUNT(*) FROM products) = 1;

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
SELECT
  'Teal Heritage Embroidered Groom Prince Coat',
  'buy',
  'Prince Coat',
  16500,
  13500,
  'Modern heritage teal Prince Coat featuring architectural motif embroidery and tailored matching silk panjabi—ideal for Holud, Akhd, or Reception.',
  'seed-prince-coat-teal.webp',
  1
WHERE (SELECT COUNT(*) FROM products) = 2;

INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
SELECT
  'Nawab Ivory Pagri, Shawl & Royal Talwar Groom Combo',
  'rent',
  'Pagri & Shoes',
  5500,
  4200,
  'Complete groom accessories package with stitched ivory & maroon velvet pagri, embroidered velvet shawl, pearl necklace, and ceremonial talwar.',
  'seed-pagri-set-pearl.webp',
  1
WHERE (SELECT COUNT(*) FROM products) = 3;
