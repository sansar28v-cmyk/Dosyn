import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMedicine } from '../context/MedicineContext';
import { Iridescence, BlurText } from '../components/reactbits';
import { startGoogleSignIn } from '../lib/supabase';
import { Mail, Lock, ChevronRight, AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const { login } = useMedicine();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    const res = await startGoogleSignIn('patient');
    if (!res.success) {
      setGoogleLoading(false);
      setError(res.message || 'Unable to start Google Sign-In.');
    } else if (res.openedInBrowser) {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate(result.user?.role === 'caregiver' ? '/caregivers' : '/');
    } else {
      setError(result.message || 'Unable to sign in.');
    }
  };

  // Use slightly lighter shader resolution on mobile screens for buttery 60fps
  const isCompact = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#ecfdf5] text-slate-900 flex flex-col justify-between">
      {/* Live interactive Iridescence WebGL2 background tuned to soft emerald / mint / pearl healthcare tones */}
      <div className="fixed inset-0 z-0">
        <Iridescence
          color="#6ee7b7"
          hueShift={-14}
          saturation={0.85}
          brightness={1.3}
          contrast={0.95}
          speed={0.8}
          scale={1.15}
          detail={isCompact ? 5 : 7}
          warp={1}
          rotation={0}
          mouseReact={true}
          amplitude={0.1}
          stir={0.5}
          sheen={0.32}
          clickSwirl={true}
          grain={0}
          fade={0}
          resolution={isCompact ? 0.65 : 0.9}
        />
        {/* Soft white/mint gradient veil so dark text and the white sign-in card are razor-sharp everywhere */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(236,253,245,0.18) 34%, rgba(248,250,252,0.72) 68%, rgba(248,250,252,0.96) 100%)',
          }}
        />
      </div>

      {/* Top Brand Header — high-contrast pills that stay legible over any wave frame */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-5 sm:pt-6">
        <div className="flex items-center gap-2.5 bg-white/92 backdrop-blur-md border border-white shadow-sm rounded-full pl-2 pr-4 py-1.5">
          <img
            src="/dosyn-logo.png"
            alt="Dosyn logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span className="text-sm font-bold tracking-tight text-slate-900">Dosyn</span>
        </div>

        <Link
          to="/signup"
          className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          Create account
        </Link>
      </header>

      {/* Bottom Content & Crisp White Sign-In Card matching app theme */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 sm:px-5 pb-7 pt-16 sm:pt-24">
        <div className="mb-5">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12] text-slate-950">
            <BlurText text="Smart medication care in motion" />
          </h1>
          <p className="text-sm text-slate-700 font-medium mt-2 leading-relaxed max-w-sm">
            AI-powered reminders, digital prescription analysis, and caregiver support — all in one calm workspace.
          </p>
        </div>

        <div className="rounded-3xl bg-white/92 backdrop-blur-2xl border border-white shadow-[0_18px_45px_-18px_rgba(15,23,42,0.22)] p-5 sm:p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="sr-only" htmlFor="login-email">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full h-11 rounded-2xl bg-slate-50 border border-slate-200 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="sr-only" htmlFor="login-password">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full h-11 rounded-2xl bg-slate-50 border border-slate-200 pl-10 pr-11 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/25 transition-all active:scale-[0.99] cursor-pointer mt-1"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign in</span>
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="my-3.5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full h-11 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
          >
            {googleLoading ? (
              <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
            ) : (
              <>
                <GoogleIcon />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-600 mt-4">
            New to Dosyn?{' '}
            <Link to="/signup" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Create an account
            </Link>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600 text-center">
          <ShieldCheck size={13} className="text-emerald-700 shrink-0" />
          <span>Move or tap the background to stir the wave • Educational platform only</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
