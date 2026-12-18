import { jsonResponse, verifyAdminRequest } from '../../_lib/auth.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const authenticated = await verifyAdminRequest(request, env);
  return jsonResponse({ authenticated }, 200);
}
