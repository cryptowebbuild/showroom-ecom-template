import { jsonResponse } from '../_lib/auth.js';
import { validateAndUploadImage } from '../_lib/products.js';

export async function onRequestPost(context) {
  const { request, env, data } = context;
  if (!data?.adminAuthenticated) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ error: 'Expected multipart/form-data' }, 400);
  }

  const file = formData.get('image');
  const uploaded = await validateAndUploadImage(env, file);
  if (uploaded.error) {
    return uploaded.error;
  }

  return jsonResponse({ key: uploaded.key, url: uploaded.url }, 201);
}
