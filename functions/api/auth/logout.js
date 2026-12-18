import { buildClearSessionCookie, jsonResponse } from '../../_lib/auth.js';

export async function onRequestPost(context) {
  const { request } = context;
  return jsonResponse(
    { authenticated: false },
    200,
    { 'Set-Cookie': buildClearSessionCookie(request) }
  );
}
