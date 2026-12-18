import { json, safeEqual, createSessionToken, sessionCookie } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.AUTH_SECRET) {
    return json({ error: 'Admin login is not configured yet. Set ADMIN_PASSWORD and AUTH_SECRET in Cloudflare.' }, 503);
  }
  const body = await request.json().catch(() => ({}));
  if (!safeEqual(String(body.password || ''), env.ADMIN_PASSWORD)) {
    return json({ error: 'Wrong password' }, 401);
  }
  const token = await createSessionToken(env);
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token) });
}
