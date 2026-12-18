// Shared product validation + image upload handling.

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function validateProduct(input) {
  const errors = [];
  const title = String(input.title || '').trim();
  const type = String(input.type || '').trim().toLowerCase();
  const category = String(input.category || '').trim();
  const description = String(input.description || '').trim();
  const regularPrice = Number(input.regular_price);
  const discountPrice = Number(input.discount_price);

  if (!title || title.length > 120) errors.push('Title is required (max 120 characters).');
  if (type !== 'buy' && type !== 'rent') errors.push('Type must be buy or rent.');
  if (!category || category.length > 60) errors.push('Category is required (max 60 characters).');
  if (description.length > 1000) errors.push('Description is too long (max 1000 characters).');
  if (!Number.isInteger(regularPrice) || regularPrice < 0 || regularPrice > 10000000) {
    errors.push('Regular price must be a whole number.');
  }
  if (!Number.isInteger(discountPrice) || discountPrice < 0 || discountPrice > 10000000) {
    errors.push('Discount price must be a whole number.');
  }
  if (Number.isInteger(regularPrice) && Number.isInteger(discountPrice)
      && regularPrice > 0 && discountPrice > regularPrice) {
    errors.push('Discount price cannot be higher than regular price.');
  }

  return {
    errors,
    value: {
      title, type, category, description,
      regular_price: regularPrice,
      discount_price: discountPrice,
    },
  };
}

export function validateImage(file) {
  if (!file || typeof file === 'string' || file.size === 0) return null; // no image sent
  if (!ALLOWED_IMAGE_TYPES[file.type]) {
    return 'Only JPG, PNG or WebP images are allowed.';
  }
  if (file.size > MAX_IMAGE_BYTES) return 'Image is too large (max 5MB).';
  return null;
}

export async function uploadImage(env, file) {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  const key = `${crypto.randomUUID()}.${ext}`;
  await env.BUCKET.put(key, file.stream(), {
    httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' },
  });
  return key;
}

export function publicProduct(row) {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    category: row.category,
    regular_price: row.regular_price,
    discount_price: row.discount_price,
    description: row.description,
    image_url: row.image_key ? `/api/images/${row.image_key}` : (row.image_url || null),
    in_stock: row.in_stock === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Accepts multipart/form-data (with optional image file) or JSON.
export async function parseProductRequest(request) {
  const contentType = request.headers.get('Content-Type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    return {
      fields: {
        title: form.get('title'),
        type: form.get('type'),
        category: form.get('category'),
        regular_price: form.get('regular_price'),
        discount_price: form.get('discount_price'),
        description: form.get('description'),
        in_stock: form.get('in_stock'),
      },
      image: form.get('image'),
    };
  }
  const body = await request.json().catch(() => ({}));
  return { fields: body, image: null };
}
