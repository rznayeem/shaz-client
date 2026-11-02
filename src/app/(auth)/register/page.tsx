'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Eye, EyeOff, Mail, Lock, Phone, User, Loader2,
  ArrowRight, ArrowLeft, Check, X,
} from 'lucide-react';
import { signUp, authClient } from '@/lib/auth-client';

type Step = 1 | 2 | 3;

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const passwordStrength = passwordRules.filter(r => r.test(password)).length;

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!name.trim()) { setError('Please enter your name'); return; }
      if (!phone.trim()) { setError('Please enter your phone number'); return; }
      const bdPhone = /^(\+?880|0)1[3-9]\d{8}$/;
      if (!bdPhone.test(phone)) { setError('Please enter a valid BD mobile number (e.g. 01XXXXXXXXX)'); return; }
      setStep(2);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!agreedToTerms) {
      setError('Please agree to the Terms & Conditions');
      return;
    }

    if (passwordStrength < 4) {
      setError('Please meet all password requirements');
      return;
    }

    setIsLoading(true);

    const formattedPhone = phone.startsWith('+880')
      ? phone
      : phone.startsWith('0')
        ? `+88${phone}`
        : `+880${phone}`;

    const { data, error: authError } = await signUp.email({
      email,
      password,
      name,
    });

    if (authError) {
      setError(authError.message || 'Registration failed. Please try again.');
      setIsLoading(false);
      return;
    }

    // Send OTP for phone verification — after verify, phone is linked to user
    try {
      await authClient.phoneNumber.sendOtp({
        phoneNumber: formattedPhone,
      });
    } catch {
      // Non-blocking — user is registered, OTP send might fail in dev
    }

    router.push(`/verify?phone=${encodeURIComponent(formattedPhone)}&update=true`);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Join SHAZ for the finest Kashmiri shawls & heritage attire
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                step >= s
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-400'
              }`}
            >
              {step > s ? <Check size={14} /> : s}
            </div>
            {s < 2 && (
              <div className={`flex-1 h-0.5 rounded-full transition-all duration-300 ${
                step > s ? 'bg-neutral-900' : 'bg-neutral-200'
              }`} />
            )}
          </div>
        ))}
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

      <AnimatePresence mode="wait">
        {/* Step 1: Name + Phone */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="mb-1 text-sm font-medium text-neutral-600">
              Step 1 — Your Information
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Full name
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার নাম / Your name"
                  required
                  autoComplete="name"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="reg-phone" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Mobile number
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500 font-medium">
                  +88
                </div>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                  placeholder="01XXXXXXXXX"
                  required
                  autoComplete="tel"
                  className="w-full pl-14 pr-4 py-3 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                />
              </div>
              <p className="mt-1 text-xs text-neutral-400">
                We&apos;ll send a verification code to this number
              </p>
            </div>

            <button
              type="button"
              onClick={handleNextStep}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 transition-all active:scale-[0.98]"
            >
              Continue
              <ArrowRight size={16} />
            </button>
          </motion.div>
        )}

        {/* Step 2: Email + Password */}
        {step === 2 && (
          <motion.form
            key="step-2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleRegister}
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-neutral-600">
                Step 2 — Account Security
              </span>
              <button
                type="button"
                onClick={() => { setStep(1); setError(''); }}
                className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
              >
                <ArrowLeft size={12} />
                Back
              </button>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="reg-email"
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

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-neutral-700 mb-1.5">
                Create password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  autoComplete="new-password"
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

              {/* Password strength */}
              {password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 space-y-1.5"
                >
                  {/* Strength bar */}
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                          passwordStrength >= i
                            ? passwordStrength <= 2
                              ? 'bg-red-400'
                              : passwordStrength === 3
                                ? 'bg-amber-400'
                                : 'bg-emerald-500'
                            : 'bg-neutral-200'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Rules */}
                  <div className="grid grid-cols-2 gap-1">
                    {passwordRules.map((rule) => (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-xs transition-colors ${
                          rule.test(password) ? 'text-emerald-600' : 'text-neutral-400'
                        }`}
                      >
                        {rule.test(password) ? <Check size={12} /> : <X size={12} />}
                        {rule.label}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 transition-colors"
              />
              <span className="text-xs text-neutral-500 leading-relaxed">
                I agree to SHAZ&apos;s{' '}
                <Link href="/terms" className="text-neutral-900 underline hover:no-underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link href="/privacy-policy" className="text-neutral-900 underline hover:no-underline">
                  Privacy Policy
                </Link>
              </span>
            </label>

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
                  Create account
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Login link */}
      <p className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-neutral-900 font-medium hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
