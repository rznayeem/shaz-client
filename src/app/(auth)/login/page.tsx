'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Phone,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { signIn, authClient } from '@/lib/auth-client';

type AuthMethod = 'password' | 'otp';
type OtpStep = 'phone' | 'verify';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');

  const [method, setMethod] = useState<AuthMethod>('password');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Password login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP login state
  const [phone, setPhone] = useState('');
  const [otpStep, setOtpStep] = useState<OtpStep>('phone');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const formatPhone = (p: string) =>
    p.startsWith('+880') ? p : p.startsWith('0') ? `+88${p}` : `+880${p}`;

  // ─── Password Login ──────────────────────────────────────
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data, error: authError } = await signIn.email({
        email,
        password,
      });

      if (authError) {
        setError(authError.message || 'Invalid email or password');
        setIsLoading(false);
        return;
      }

      const userRole = (data?.user as any)?.role || 'user';
      const isAdmin = ['admin', 'moderator'].includes(userRole);

      let target = '/';
      if (callbackUrl) {
        if (callbackUrl.startsWith('/dashboard') && !isAdmin) {
          target = '/';
        } else {
          target = callbackUrl;
        }
      } else if (isAdmin) {
        target = '/dashboard';
      } else {
        target = '/';
      }

      // Hard redirect ensures cookies are attached to all server components and edge middleware
      window.location.href = target;
    } catch (err: any) {
      setError(err?.message || 'Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  // ─── OTP Login: Send OTP ─────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formattedPhone = formatPhone(phone);

    try {
      await authClient.phoneNumber.sendOtp({
        phoneNumber: formattedPhone,
      });

      setOtpStep('verify');
      setResendCooldown(60);
      setIsLoading(false);

      // Auto-focus first OTP input
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err?.message || 'Failed to send OTP. Please try again.');
      setIsLoading(false);
    }
  };

  // ─── OTP Login: Verify OTP ───────────────────────────────
  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) return;

    setError('');
    setIsLoading(true);

    try {
      const formattedPhone = formatPhone(phone);

      const { data, error: authError } = await authClient.phoneNumber.verify({
        phoneNumber: formattedPhone,
        code,
      });

      if (authError) {
        setError(authError.message || 'Invalid OTP. Please try again.');
        setIsLoading(false);
        return;
      }

      const userRole = (data?.user as any)?.role || 'user';
      const isAdmin = ['admin', 'moderator'].includes(userRole);

      let target = '/';
      if (callbackUrl) {
        if (callbackUrl.startsWith('/dashboard') && !isAdmin) {
          target = '/';
        } else {
          target = callbackUrl;
        }
      } else if (isAdmin) {
        target = '/dashboard';
      } else {
        target = '/';
      }

      window.location.href = target;
    } catch (err: any) {
      setError(err?.message || 'Verification failed. Please try again.');
      setIsLoading(false);
    }
  };

  // ─── OTP Input Handlers ──────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];

    // Handle paste
    if (value.length > 1) {
      const digits = value.slice(0, 6).split('');
      digits.forEach((d, i) => {
        if (index + i < 6) newOtp[index + i] = d;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + digits.length, 5);
      otpRefs.current[nextIndex]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // Auto-verify when all digits entered
  useEffect(() => {
    if (otpStep === 'verify' && otp.every(d => d) && !isLoading) {
      handleVerifyOtp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp, otpStep]);

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    try {
      await authClient.phoneNumber.sendOtp({
        phoneNumber: formatPhone(phone),
      });
      setResendCooldown(60);
      setError('');
    } catch {
      setError('Failed to resend code. Please try again.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Sign in to your account to continue shopping
        </p>
      </div>

      {/* Auth method toggle */}
      <div className="flex bg-neutral-100 rounded-xl p-1 mb-6">
        <button
          type="button"
          onClick={() => {
            setMethod('password');
            setError('');
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'password'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <Lock size={16} />
          Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod('otp');
            setError('');
            setOtpStep('phone');
            setOtp(['', '', '', '', '', '']);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'otp'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <Phone size={16} />
          OTP
        </button>
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forms */}
      <AnimatePresence mode="wait">
        {method === 'password' ? (
          /* ── Password Login Form ── */
          <motion.form
            key="password-form"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handlePasswordLogin}
            className="space-y-4"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-neutral-700 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  minLength={8}
                  autoComplete="current-password"
                  className="w-full pl-11 pr-12 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </motion.form>
        ) : otpStep === 'phone' ? (
          /* ── OTP Login: Phone Input ── */
          <motion.form
            key="otp-phone-form"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSendOtp}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="otp-phone"
                className="block text-sm font-medium text-neutral-700 mb-1.5"
              >
                Phone number
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500 font-medium">
                  +88
                </div>
                <input
                  id="otp-phone"
                  type="tel"
                  value={phone}
                  onChange={e =>
                    setPhone(e.target.value.replace(/[^0-9+]/g, ''))
                  }
                  placeholder="01XXXXXXXXX"
                  required
                  autoComplete="tel"
                  className="w-full pl-14 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
              <p className="mt-1.5 text-xs text-neutral-400">
                We&apos;ll send a 6-digit verification code to this number
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  Send OTP
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </motion.form>
        ) : (
          /* ── OTP Login: Verify Code ── */
          <motion.div
            key="otp-verify-form"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Info */}
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                <ShieldCheck size={24} className="text-emerald-500" />
              </div>
              <p className="text-sm text-neutral-600">
                Enter the 6-digit code sent to
              </p>
              <p className="text-sm font-semibold text-neutral-900 mt-0.5">
                +88{phone.replace(/^\+?88/, '')}
              </p>
            </div>

            {/* OTP Inputs */}
            <div className="flex justify-center gap-2.5">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => {
                    otpRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  onPaste={e => {
                    e.preventDefault();
                    const text = e.clipboardData
                      .getData('text')
                      .replace(/\D/g, '');
                    handleOtpChange(i, text);
                  }}
                  className="w-12 h-14 text-center text-lg font-semibold rounded-xl border border-neutral-200 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              ))}
            </div>

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
                <Loader2 size={16} className="animate-spin" />
                Verifying...
              </div>
            )}

            {/* Resend + Change number */}
            <div className="flex flex-col items-center gap-2 pt-2">
              <div className="text-sm text-neutral-500">
                {resendCooldown > 0 ? (
                  <span>Resend in {resendCooldown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-neutral-900 font-medium hover:underline"
                  >
                    Resend code
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOtpStep('phone');
                  setOtp(['', '', '', '', '', '']);
                  setError('');
                }}
                className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                Change phone number
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-neutral-200" />
        <span className="text-xs text-neutral-400 uppercase tracking-wider">
          or
        </span>
        <div className="flex-1 h-px bg-neutral-200" />
      </div>

      {/* Guest continue */}
      <Link
        href="/"
        className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-neutral-200 text-neutral-700 rounded-xl text-sm font-medium hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 transition-all"
      >
        Continue as Guest
      </Link>

      {/* Register link */}
      <p className="mt-6 text-center text-sm text-neutral-500">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="text-neutral-900 font-medium hover:underline"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-75 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-neutral-400" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
