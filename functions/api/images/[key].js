import { SAFE_KEY_REGEX } from '../../_lib/products.js';

export async function onRequestGet(context) {
  const { params, env, request } = context;
  const key = typeof params.key === 'string' ? decodeURIComponent(params.key) : '';

  if (!key || !SAFE_KEY_REGEX.test(key)) {
    return new Response('Invalid image key', { status: 400 });
  }

  if (env?.BUCKET) {
    const object = await env.BUCKET.get(key);
    if (object) {
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      if (!headers.get('Content-Type')) {
        headers.set('Content-Type', key.endsWith('.png') ? 'image/png' : key.endsWith('.jpg') ? 'image/jpeg' : 'image/webp');
      }
      headers.set('ETag', object.httpEtag);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(object.body, { status: 200, headers });
    }
  }

  // Fallback for initial seeded sample products before images are uploaded to R2
  if (key.startsWith('seed-') && env?.ASSETS) {
    const assetUrl = new URL(`/seed/${key}`, request.url);
    const assetRes = await env.ASSETS.fetch(assetUrl);
    if (assetRes.ok) {
      const headers = new Headers(assetRes.headers);
      headers.set('Cache-Control', 'public, max-age=86400');
      return new Response(assetRes.body, { status: 200, headers });
    }
  }

  return new Response('Image not found', { status: 404 });
}
