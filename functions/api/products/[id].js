import { json, requireAdmin } from '../../_lib/auth.js';
import {
  validateProduct, validateImage, uploadImage, publicProduct, parseProductRequest,
} from '../../_lib/products.js';

function productId(params) {
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// PUT /api/products/:id — admin only (full edit, optional new image)
export async function onRequestPut({ request, env, params }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'Invalid product id' }, 400);

  const existing = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: 'Product not found' }, 404);

  const { fields, image } = await parseProductRequest(request);
  const { errors, value } = validateProduct(fields);
  const imageError = validateImage(image);
  if (imageError) errors.push(imageError);
  if (errors.length) return json({ error: errors.join(' ') }, 400);

  let imageKey = existing.image_key;
  let imageUrl = existing.image_url;
  if (image && typeof image !== 'string' && image.size > 0) {
    imageKey = await uploadImage(env, image);
    imageUrl = null;
    if (existing.image_key) await env.BUCKET.delete(existing.image_key);
  }

  const inStock = fields.in_stock === undefined || fields.in_stock === null
    ? existing.in_stock
    : (fields.in_stock === '0' || fields.in_stock === false || fields.in_stock === 0 ? 0 : 1);

  await env.DB.prepare(
    `UPDATE products
     SET title = ?, type = ?, category = ?, regular_price = ?, discount_price = ?,
         description = ?, image_key = ?, image_url = ?, in_stock = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).bind(
    value.title, value.type, value.category, value.regular_price, value.discount_price,
    value.description, imageKey, imageUrl, inStock, id,
  ).run();

  const row = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return json({ product: publicProduct(row) });
}

// PATCH /api/products/:id — admin only (stock toggle: { in_stock: true|false })
export async function onRequestPatch({ request, env, params }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'Invalid product id' }, 400);

  const body = await request.json().catch(() => ({}));
  if (typeof body.in_stock !== 'boolean') {
    return json({ error: 'in_stock must be true or false' }, 400);
  }
  const result = await env.DB.prepare(
    "UPDATE products SET in_stock = ?, updated_at = datetime('now') WHERE id = ?",
  ).bind(body.in_stock ? 1 : 0, id).run();
  if (!result.meta.changes) return json({ error: 'Product not found' }, 404);

  const row = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return json({ product: publicProduct(row) });
}

// DELETE /api/products/:id — admin only (also deletes the R2 image)
export async function onRequestDelete({ request, env, params }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const id = productId(params);
  if (!id) return json({ error: 'Invalid product id' }, 400);

  const existing = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: 'Product not found' }, 404);

  await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
  if (existing.image_key) await env.BUCKET.delete(existing.image_key);
  return json({ ok: true });
}
