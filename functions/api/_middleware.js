import { jsonResponse, verifyAdminRequest } from '../_lib/auth.js';

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const PUBLIC_AUTH_POST_PATHS = new Set(['/api/auth/login', '/api/auth/logout']);

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  try {
    if (WRITE_METHODS.has(method) && !PUBLIC_AUTH_POST_PATHS.has(url.pathname)) {
      const isAuthorized = await verifyAdminRequest(request, env);
      if (!isAuthorized) {
        return jsonResponse({ error: 'Unauthorized' }, 401);
      }
      context.data.adminAuthenticated = true;
    }

    return await next();
  } catch (err) {
    console.error('API Error:', err);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
}
