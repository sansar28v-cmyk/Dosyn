const API_BASE = import.meta.env.VITE_API_URL || '';

export function getToken() {
  return localStorage.getItem('dm_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('dm_token', token);
  else localStorage.removeItem('dm_token');
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export function getFileDownloadUrl(prescriptionId) {
  const token = getToken();
  return `${API_BASE}/api/prescriptions/${prescriptionId}/file?token=${encodeURIComponent(token)}`;
}
