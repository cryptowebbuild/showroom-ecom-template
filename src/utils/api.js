async function handleJson(res) {
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || 'Unexpected response format' };
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function fetchProducts({ type = 'all', category = 'All' } = {}) {
  const params = new URLSearchParams();
  if (type && type !== 'all') params.set('type', type);
  if (category && category !== 'All') params.set('category', category);
  const qs = params.toString();
  const res = await fetch(`/api/products${qs ? `?${qs}` : ''}`);
  const data = await handleJson(res);
  return data.products || [];
}

export async function checkAdminSession() {
  const res = await fetch('/api/auth/session');
  return handleJson(res);
}

export async function loginAdmin(password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return handleJson(res);
}

export async function logoutAdmin() {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  return handleJson(res);
}

export async function uploadProductImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });
  return handleJson(res);
}

export async function createProduct(payload) {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function updateProduct(id, payload) {
  const res = await fetch(`/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function deleteProduct(id) {
  const res = await fetch(`/api/products/${id}`, {
    method: 'DELETE',
  });
  return handleJson(res);
}
