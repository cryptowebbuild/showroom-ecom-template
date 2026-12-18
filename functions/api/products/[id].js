import { jsonResponse } from '../../_lib/auth.js';
import { validateAndUploadImage, validateProductPayload } from '../../_lib/products.js';

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function onRequestGet(context) {
  const { params, env } = context;
  const id = parseId(params.id);
  if (!id) return jsonResponse({ error: 'Invalid product ID' }, 400);

  const product = await env.DB.prepare(
    `SELECT id, title, type, category, regular_price, discount_price, description, image_key, in_stock, created_at, updated_at
     FROM products WHERE id = ?`
  )
    .bind(id)
    .first();

  if (!product) return jsonResponse({ error: 'Product not found' }, 404);
  return jsonResponse({ product }, 200);
}

export async function onRequestPut(context) {
  const { request, params, env, data } = context;
  if (!data?.adminAuthenticated) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const id = parseId(params.id);
  if (!id) return jsonResponse({ error: 'Invalid product ID' }, 400);

  const existing = await env.DB.prepare(
    'SELECT id, title, type, category, regular_price, discount_price, description, image_key, in_stock FROM products WHERE id = ?'
  )
    .bind(id)
    .first();

  if (!existing) {
    return jsonResponse({ error: 'Product not found' }, 404);
  }

  const contentType = request.headers.get('Content-Type') || '';
  let rawInput = {};

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const imageFile = formData.get('image');
    let nextImageKey = formData.get('image_key') || undefined;

    if (imageFile && typeof imageFile !== 'string' && imageFile.size > 0) {
      const uploaded = await validateAndUploadImage(env, imageFile);
      if (uploaded.error) return uploaded.error;
      nextImageKey = uploaded.key;
    }

    for (const field of ['title', 'type', 'category', 'regular_price', 'discount_price', 'description', 'in_stock']) {
      if (formData.has(field)) rawInput[field] = formData.get(field);
    }
    if (nextImageKey) rawInput.image_key = nextImageKey;
  } else {
    try {
      rawInput = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }
  }

  const { valid, errors, data: clean } = validateProductPayload(rawInput, { partial: true });
  if (!valid) {
    return jsonResponse({ error: errors.join('; ') }, 400);
  }

  const merged = {
    title: clean.title ?? existing.title,
    type: clean.type ?? existing.type,
    category: clean.category ?? existing.category,
    regular_price: clean.regular_price ?? existing.regular_price,
    discount_price: clean.discount_price ?? existing.discount_price,
    description: clean.description ?? existing.description,
    image_key: clean.image_key ?? existing.image_key,
    in_stock: clean.in_stock ?? existing.in_stock,
  };

  await env.DB.prepare(
    `UPDATE products
     SET title = ?, type = ?, category = ?, regular_price = ?, discount_price = ?, description = ?, image_key = ?, in_stock = ?, updated_at = datetime('now')
     WHERE id = ?`
  )
    .bind(
      merged.title,
      merged.type,
      merged.category,
      merged.regular_price,
      merged.discount_price,
      merged.description,
      merged.image_key,
      merged.in_stock,
      id
    )
    .run();

  if (clean.image_key && clean.image_key !== existing.image_key && existing.image_key && env.BUCKET) {
    try {
      await env.BUCKET.delete(existing.image_key);
    } catch {
      // Non-fatal if deleting an unuploaded seed key
    }
  }

  const updated = await env.DB.prepare(
    `SELECT id, title, type, category, regular_price, discount_price, description, image_key, in_stock, created_at, updated_at
     FROM products WHERE id = ?`
  )
    .bind(id)
    .first();

  return jsonResponse({ product: updated }, 200);
}

export async function onRequestDelete(context) {
  const { params, env, data } = context;
  if (!data?.adminAuthenticated) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const id = parseId(params.id);
  if (!id) return jsonResponse({ error: 'Invalid product ID' }, 400);

  const existing = await env.DB.prepare('SELECT id, image_key FROM products WHERE id = ?').bind(id).first();
  if (!existing) {
    return jsonResponse({ error: 'Product not found' }, 404);
  }

  await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();

  if (existing.image_key && env.BUCKET) {
    await env.BUCKET.delete(existing.image_key);
  }

  return jsonResponse({ deleted: true, id }, 200);
}
