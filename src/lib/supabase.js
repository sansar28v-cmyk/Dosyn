import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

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

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }
  return { success: true };
}
