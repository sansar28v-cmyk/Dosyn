import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const MOBILE_OAUTH_REDIRECT = 'com.dosemitra.app://login-callback';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Handles the incoming Android deep link URL returned by Supabase OAuth
 * (supports both PKCE `?code=...` and implicit `#access_token=...` flows).
 */
export async function handleOAuthCallbackUrl(url) {
  if (!supabase || !url || !url.startsWith('com.dosemitra.app://')) {
    return { handled: false };
  }

  try {
    await Browser.close();
  } catch {
    // Ignore if browser tab is already closed
  }

  try {
    const parsed = new URL(url);
    const searchParams = new URLSearchParams(parsed.search);
    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));

    const oauthError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (oauthError) {
      return { handled: true, error: decodeURIComponent(oauthError) };
    }

    const code = searchParams.get('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) return { handled: true, error: error.message };
      return { handled: true };
    }

    const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');
    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) return { handled: true, error: error.message };
      return { handled: true };
    }

    return { handled: true, error: 'No sign-in token found in callback URL.' };
  } catch (err) {
    return { handled: true, error: err?.message || 'Failed to complete Google Sign-In.' };
  }
}

/**
 * Starts Google OAuth sign-in via Supabase.
 * Automatically persists the selected role ('patient' | 'caregiver') for first-time Google users.
 */
export async function startGoogleSignIn(role = 'patient') {
  if (!supabase) {
    return {
      success: false,
      needsConfig: true,
      message:
        'Google Sign-In needs your Supabase URL and Anon Key in .env (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY).',
    };
  }

  localStorage.setItem('dosyn_pending_oauth_role', role);

  const isNative = Capacitor.isNativePlatform();
  const redirectTo = isNative ? MOBILE_OAUTH_REDIRECT : `${window.location.origin}/`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: isNative,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  if (isNative) {
    if (!data?.url) {
      return { success: false, message: 'Unable to open Google Sign-In URL.' };
    }
    await Browser.open({ url: data.url });
    return { success: true, openedInBrowser: true };
  }

  return { success: true };
}
