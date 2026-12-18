import { jsonResponse } from '../../_lib/auth.js';
import { validateAndUploadImage, validateProductPayload } from '../../_lib/products.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env?.DB) {
    return jsonResponse({ error: 'D1 database binding (DB) is not configured' }, 500);
  }

  const url = new URL(request.url);
  const type = url.searchParams.get('type');
  const category = url.searchParams.get('category');

  const conditions = [];
  const params = [];

  if (type === 'buy' || type === 'rent') {
    conditions.push('type = ?');
    params.push(type);
  }

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT id, title, type, category, regular_price, discount_price, description, image_key, in_stock, created_at, updated_at
    FROM products
    ${whereClause}
    ORDER BY in_stock DESC, id DESC
  `;

  const result = await env.DB.prepare(query).bind(...params).all();
  return jsonResponse({ products: result.results || [] }, 200);
}

export async function onRequestPost(context) {
  const { request, env, data } = context;
  if (!data?.adminAuthenticated) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }
  if (!env?.DB) {
    return jsonResponse({ error: 'D1 database binding (DB) is not configured' }, 500);
  }

  const contentType = request.headers.get('Content-Type') || '';
  let rawInput = {};

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const imageFile = formData.get('image');
    let imageKey = formData.get('image_key');

    if (imageFile && typeof imageFile !== 'string' && imageFile.size > 0) {
      const uploaded = await validateAndUploadImage(env, imageFile);
      if (uploaded.error) return uploaded.error;
      imageKey = uploaded.key;
    }

    rawInput = {
      title: formData.get('title'),
      type: formData.get('type'),
      category: formData.get('category'),
      regular_price: formData.get('regular_price'),
      discount_price: formData.get('discount_price'),
      description: formData.get('description'),
      image_key: imageKey,
      in_stock: formData.get('in_stock') ?? 1,
    };
  } else {
    try {
      rawInput = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }
  }

  const { valid, errors, data: clean } = validateProductPayload(rawInput, { partial: false });
  if (!valid) {
    return jsonResponse({ error: errors.join('; ') }, 400);
  }

  const insertResult = await env.DB.prepare(
    `INSERT INTO products (title, type, category, regular_price, discount_price, description, image_key, in_stock)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      clean.title,
      clean.type,
      clean.category,
      clean.regular_price,
      clean.discount_price,
      clean.description,
      clean.image_key,
      clean.in_stock
    )
    .run();

  const newId = insertResult.meta?.last_row_id;
  const created = await env.DB.prepare(
    `SELECT id, title, type, category, regular_price, discount_price, description, image_key, in_stock, created_at, updated_at
     FROM products WHERE id = ?`
  )
    .bind(newId)
    .first();

  return jsonResponse({ product: created }, 201);
}
