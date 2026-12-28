import { handleLocalApi } from './localBackend';
import { handleSupabaseApi } from './supabaseApi';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const isNativeApp =
  typeof window !== 'undefined' &&
  (Boolean(window.Capacitor?.isNativePlatform?.()) || window.location.protocol === 'capacitor:');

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

  // Route Supabase Google OAuth sessions directly to Supabase Postgres (skip /api/chat so OpenRouter works!)
  const authProvider = localStorage.getItem('dm_auth_provider');
  if (authProvider === 'supabase' && !isFormData && !endpoint.startsWith('/api/chat')) {
    return handleSupabaseApi(endpoint, options);
  }

  // Use instant on-device backend when signed in locally OR when running standalone APK without a deployed API URL
  if (!isFormData && (token.startsWith('local.') || (!API_BASE && isNativeApp))) {
    return handleLocalApi(endpoint, options, token);
  }

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      // If a Supabase Google session calls /api/chat and Express rejects the token, fall back to built-in AI knowledge
      if (
        authProvider === 'supabase' &&
        endpoint.startsWith('/api/chat') &&
        (response.status === 401 || response.status === 403 || response.status >= 500)
      ) {
        return handleLocalApi(endpoint, options, token);
      }
      const err = new Error(data.error || `Request failed (${response.status})`);
      err.status = response.status;
      throw err;
    }
    return data;
  } catch (err) {
    const isNetworkError =
      err instanceof TypeError || /failed to fetch|network|load failed/i.test(err?.message || '');
    if (isNetworkError && !isFormData) {
      return handleLocalApi(endpoint, options, token);
    }
    throw err;
  }
}

export function getFileDownloadUrl(prescriptionId) {
  const token = getToken();
  return `${API_BASE}/api/prescriptions/${prescriptionId}/file?token=${encodeURIComponent(token)}`;
}
