'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, Loader2, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

type Method = 'email' | 'phone';

export default function ForgotPasswordPage() {
  const [method, setMethod] = useState<Method>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleEmailReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const { data, error: authError } = await authClient.requestPasswordReset({
      email,
      redirectTo: '/reset-password',
    });

    if (authError) {
      setError(authError.message || 'Something went wrong. Please try again.');
      setIsLoading(false);
      return;
    }

    setSuccessMessage(data?.status ? `We've sent a password reset link to ${email}. Click the link to set a new password.` : 'Check your email for the reset link');
    setSent(true);
    setIsLoading(false);
  };

  const handlePhoneReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formattedPhone = phone.startsWith('+880')
      ? phone
      : phone.startsWith('0')
        ? `+88${phone}`
        : `+880${phone}`;

    const { data, error: authError } = await authClient.phoneNumber.requestPasswordReset({
      phoneNumber: formattedPhone,
    });

    if (authError) {
      setError(authError.message || 'Something went wrong. Please try again.');
      setIsLoading(false);
      return;
    }

    setSuccessMessage(data?.status ? `We've sent a verification code to your phone number ending in ...${formattedPhone.slice(-4)}. Use it to reset your password.` : 'Check your phone for the OTP code');
    setSent(true);
    setIsLoading(false);
  };

  // Success state
  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} className="text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Check your {method === 'email' ? 'inbox' : 'phone'}</h1>
        <p className="text-sm text-neutral-500 mb-8 leading-relaxed">
          {successMessage}
        </p>

        {method === 'phone' && (
          <Link
            href={`/reset-password?phone=${encodeURIComponent(phone.startsWith('+880') ? phone : phone.startsWith('0') ? `+88${phone}` : `+880${phone}`)}`}
            className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-all mb-4"
          >
            Enter OTP Code
            <ArrowRight size={16} />
          </Link>
        )}

        <div className="space-y-3">
          <button
            onClick={() => { setSent(false); setError(''); }}
            className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            Didn&apos;t receive it? Try again
          </button>
          <div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-sm text-neutral-900 font-medium hover:underline"
            >
              <ArrowLeft size={14} />
              Back to sign in
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          No worries, we&apos;ll help you reset it
        </p>
      </div>

      {/* Method toggle */}
      <div className="flex bg-neutral-100 rounded-xl p-1 mb-6">
        <button
          type="button"
          onClick={() => { setMethod('email'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'email'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <Mail size={16} />
          Email
        </button>
        <button
          type="button"
          onClick={() => { setMethod('phone'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'phone'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <Phone size={16} />
          Phone
        </button>
      </div>

      {/* Error */}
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

      <AnimatePresence mode="wait">
        {method === 'email' ? (
          <motion.form
            key="email-reset"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleEmailReset}
            className="space-y-4"
          >
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <>Send reset link <ArrowRight size={16} /></>}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="phone-reset"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handlePhoneReset}
            className="space-y-4"
          >
            <div>
              <label htmlFor="reset-phone" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Phone number
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500 font-medium">+88</div>
                <input
                  id="reset-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                  placeholder="01XXXXXXXXX"
                  required
                  autoComplete="tel"
                  className="w-full pl-14 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <>Send OTP <ArrowRight size={16} /></>}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Back to login */}
      <p className="mt-6 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
