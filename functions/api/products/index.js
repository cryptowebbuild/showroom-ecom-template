import { json, requireAdmin } from '../../_lib/auth.js';
import {
  validateProduct, validateImage, uploadImage, publicProduct, parseProductRequest,
} from '../../_lib/products.js';

// GET /api/products — public storefront list
export async function onRequestGet({ env }) {
  const { results } = await env.DB
    .prepare('SELECT * FROM products ORDER BY created_at DESC, id DESC')
    .all();
  return json({ products: results.map(publicProduct) }, 200, {
    'Cache-Control': 'public, max-age=30',
  });
}

// POST /api/products — admin only, multipart (image) or JSON
export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  const { fields, image } = await parseProductRequest(request);
  const { errors, value } = validateProduct(fields);
  const imageError = validateImage(image);
  if (imageError) errors.push(imageError);
  if (errors.length) return json({ error: errors.join(' ') }, 400);

  let imageKey = null;
  if (image && typeof image !== 'string' && image.size > 0) {
    imageKey = await uploadImage(env, image);
  }

  const inStock = fields.in_stock === '0' || fields.in_stock === false || fields.in_stock === 0 ? 0 : 1;
  const result = await env.DB.prepare(
    `INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(
    value.title, value.type, value.category, value.regular_price,
    value.discount_price, value.description, imageKey, inStock,
  ).run();

  const row = await env.DB.prepare('SELECT * FROM products WHERE id = ?')
    .bind(result.meta.last_row_id).first();
  return json({ product: publicProduct(row) }, 201);
}
