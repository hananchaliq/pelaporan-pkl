import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface LoginViewProps {
  onContinueDemo: () => void;
}

function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan kata sandi Anda.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum selesai.';
    case 'auth/unauthorized-domain':
      return 'Domain ini belum diotorisasi di Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.';
    default:
      return 'Gagal masuk. Silakan coba beberapa saat lagi.';
  }
}

export function LoginView({ onContinueDemo }: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) return;
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(mapFirebaseAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (nama.trim()) {
          await updateProfile(cred.user, { displayName: nama.trim() });
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(mapFirebaseAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col justify-center bg-[#F8FAFC] px-4 py-8 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
        className="mx-auto w-full max-w-md space-y-6"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="h-14 w-14 overflow-hidden rounded-2xl border border-[#E2E8F0] shadow-xs">
            <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
              <rect width="64" height="64" rx="14" fill="#1E3A8A" />
              <rect x="11" y="11" width="42" height="42" rx="4" fill="#F8FAFC" />
              <path
                d="M11 15C11 12.7909 12.7909 11 15 11H19V53H15C12.7909 53 11 51.2091 11 49V15Z"
                fill="#2563EB"
              />
              <rect x="24" y="22" width="22" height="4" rx="2" fill="#1E3A8A" />
              <rect x="24" y="31" width="22" height="3.5" rx="1.75" fill="#94A3B8" />
              <rect x="24" y="39" width="15" height="3.5" rx="1.75" fill="#94A3B8" />
              <path d="M41 11H48V23L44.5 19.5L41 23V11Z" fill="#10B981" />
            </svg>
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Buku Saku PKL
            </h1>
            <p className="text-sm text-slate-600">
              Masuk untuk melihat progres PKL, jurnal harian, dan laporan Anda secara real-time.
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-7 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isFirebaseConfigured ? (
            <>
              {/* Google Sign-In */}
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[44px] flex items-center justify-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F8FAFC] active:scale-[0.98] disabled:opacity-60 transition-all"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Masuk dengan Google</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#E2E8F0]" />
                <span className="mx-3 shrink-0 text-xs font-medium text-slate-400">
                  atau dengan email
                </span>
                <div className="flex-grow border-t border-[#E2E8F0]" />
              </div>

              <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="login-nama"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nama Lengkap Siswa
                    </label>
                    <div className="relative">
                      <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        id="login-nama"
                        type="text"
                        required
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Contoh: Hanan Chaliq"
                        className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@sekolah.sch.id"
                      className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 active:scale-[0.98] disabled:opacity-60 transition-all"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Masuk ke Buku Saku' : 'Daftar Akun Baru'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center text-xs text-slate-600 pt-1">
                {mode === 'login' ? (
                  <>
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMode('register');
                      }}
                      className="font-semibold text-[#1E3A8A] hover:underline"
                    >
                      Daftar sekarang
                    </button>
                  </>
                ) : (
                  <>
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMode('login');
                      }}
                      className="font-semibold text-[#1E3A8A] hover:underline"
                    >
                      Masuk di sini
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm text-slate-600">
                Konfigurasi Firebase belum terhubung di environment ini. Anda tetap dapat masuk
                menggunakan penyimpanan lokal perangkat.
              </p>
              <button
                type="button"
                onClick={onContinueDemo}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
              >
                <span>Masuk (Mode Lokal)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {isFirebaseConfigured && (
          <div className="text-center">
            <button
              type="button"
              onClick={onContinueDemo}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              Lanjutkan tanpa akun (simpan di perangkat ini saja)
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
