import { jsonResponse } from './auth.js';

export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const SAFE_KEY_REGEX = /^[a-zA-Z0-9._-]+$/;

const EXT_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function matchesImageSignature(bytes, mimeType) {
  if (bytes.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

export async function validateAndUploadImage(env, file) {
  if (!env?.BUCKET) {
    return { error: jsonResponse({ error: 'R2 storage binding (BUCKET) is not configured' }, 500) };
  }
  if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
    return { error: jsonResponse({ error: 'Valid image file is required' }, 400) };
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      error: jsonResponse(
        { error: 'Unsupported image type. Allowed: image/jpeg, image/png, image/webp' },
        400
      ),
    };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return {
      error: jsonResponse({ error: 'Image file size must be between 1 byte and 5MB' }, 400),
    };
  }

  const buffer = await file.arrayBuffer();
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    return { error: jsonResponse({ error: 'Image exceeds 5MB limit' }, 400) };
  }

  const bytes = new Uint8Array(buffer);
  if (!matchesImageSignature(bytes, file.type)) {
    return {
      error: jsonResponse({ error: 'File contents do not match declared image MIME type' }, 400),
    };
  }

  const ext = EXT_BY_MIME[file.type] || 'webp';
  const key = `prod-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  await env.BUCKET.put(key, buffer, {
    httpMetadata: {
      contentType: file.type,
    },
  });

  return { key, url: `/api/images/${key}` };
}

export function validateProductPayload(input, { partial = false } = {}) {
  const errors = [];
  const clean = {};

  if (!partial || input.title !== undefined) {
    const title = String(input.title ?? '').trim();
    if (!title || title.length > 160) {
      errors.push('Title is required (max 160 characters)');
    } else {
      clean.title = title;
    }
  }

  if (!partial || input.type !== undefined) {
    const type = String(input.type ?? '').trim().toLowerCase();
    if (type !== 'buy' && type !== 'rent') {
      errors.push('Type must be "buy" or "rent"');
    } else {
      clean.type = type;
    }
  }

  if (!partial || input.category !== undefined) {
    const category = String(input.category ?? '').trim();
    if (!category || category.length > 80) {
      errors.push('Category is required');
    } else {
      clean.category = category;
    }
  }

  if (!partial || input.regular_price !== undefined) {
    const regular = Number(input.regular_price);
    if (!Number.isFinite(regular) || regular < 0) {
      errors.push('Regular price must be a non-negative number');
    } else {
      clean.regular_price = Math.round(regular);
    }
  }

  if (!partial || input.discount_price !== undefined) {
    const discount = Number(input.discount_price);
    if (!Number.isFinite(discount) || discount < 0) {
      errors.push('Discount price must be a non-negative number');
    } else {
      clean.discount_price = Math.round(discount);
    }
  }

  if (!partial || input.description !== undefined) {
    clean.description = String(input.description ?? '').trim().slice(0, 1200);
  }

  if (!partial || input.image_key !== undefined) {
    const imageKey = String(input.image_key ?? '').trim();
    if (!imageKey || !SAFE_KEY_REGEX.test(imageKey)) {
      errors.push('Valid image_key is required');
    } else {
      clean.image_key = imageKey;
    }
  }

  if (input.in_stock !== undefined) {
    const raw = input.in_stock;
    clean.in_stock = raw === true || raw === 1 || raw === '1' || raw === 'true' ? 1 : 0;
  } else if (!partial) {
    clean.in_stock = 1;
  }

  return { valid: errors.length === 0, errors, data: clean };
}
