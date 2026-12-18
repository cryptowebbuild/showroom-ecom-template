import {
  buildSessionCookie,
  jsonResponse,
  signAdminToken,
  verifyAdminPassword,
} from '../../_lib/auth.js';

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env?.ADMIN_PASSWORD || !env?.AUTH_SECRET) {
    return jsonResponse(
      { error: 'Admin authentication secrets (ADMIN_PASSWORD / AUTH_SECRET) are not configured' },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const password = typeof body?.password === 'string' ? body.password : '';
  const valid = await verifyAdminPassword(password, env.ADMIN_PASSWORD);

  if (!valid) {
    return jsonResponse({ error: 'Incorrect password' }, 401);
  }

  const token = await signAdminToken(env.AUTH_SECRET);
  return jsonResponse(
    { authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) }
  );
}
