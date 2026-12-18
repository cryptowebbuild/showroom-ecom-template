// GET /api/images/:key — serves R2 images through Pages Functions,
// so no public R2 custom domain is required.
export async function onRequestGet({ env, params }) {
  const key = decodeURIComponent(params.key || '');
  if (!key || key.includes('/') || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  const object = await env.BUCKET.get(key);
  if (!object) return new Response('Not found', { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(object.body, { headers });
}
