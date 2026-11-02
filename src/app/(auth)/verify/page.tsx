'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { Loader2, ArrowRight, CheckCircle2, RotateCw } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';
  const shouldUpdatePhone = searchParams.get('update') === 'true';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];

    // Handle paste
    if (value.length > 1) {
      const digits = value.slice(0, 6).split('');
      digits.forEach((d, i) => {
        if (i + index < 6) newOtp[i + index] = d;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + digits.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setError('');
    setIsLoading(true);

    const { data, error: authError } = await authClient.phoneNumber.verify({
      phoneNumber: phone,
      code,
      ...(shouldUpdatePhone && { updatePhoneNumber: true }),
    });

    if (authError) {
      setError(authError.message || 'Invalid verification code. Please try again.');
      setIsLoading(false);
      return;
    }

    setSuccess(true);
    setIsLoading(false);

    // Auto-redirect after 2 seconds
    setTimeout(() => {
      router.push('/');
      router.refresh();
    }, 2000);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;

    try {
      await authClient.phoneNumber.sendOtp({
        phoneNumber: phone,
      });
      setResendCooldown(60);
      setError('');
    } catch {
      setError('Failed to resend code. Please try again.');
    }
  };

  // Auto-submit when all digits entered
  useEffect(() => {
    if (otp.every((d) => d) && !isLoading) {
      handleVerify();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} className="text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Phone verified!</h1>
        <p className="text-sm text-neutral-500 mb-4">
          Your account has been verified successfully. Redirecting you...
        </p>
        <Loader2 size={20} className="animate-spin text-neutral-400 mx-auto" />
      </motion.div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          Verify your phone
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Enter the 6-digit code sent to{' '}
          <span className="font-medium text-neutral-700">
            {phone ? `${phone.slice(0, 4)}****${phone.slice(-4)}` : 'your phone'}
          </span>
        </p>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm"
        >
          {error}
        </motion.div>
      )}

      {/* OTP inputs */}
      <div className="flex gap-2 sm:gap-3 justify-center mb-8">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => {
              e.preventDefault();
              const paste = e.clipboardData.getData('text').replace(/\D/g, '');
              handleChange(index, paste);
            }}
            className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl border-2 text-center text-xl font-semibold transition-all duration-200 focus:outline-none ${
              digit
                ? 'border-neutral-900 bg-neutral-50 text-neutral-900'
                : 'border-neutral-200 bg-white text-neutral-900'
            } focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/20`}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
          />
        ))}
      </div>

      {/* Verify button */}
      <button
        type="button"
        onClick={handleVerify}
        disabled={isLoading || otp.some((d) => !d)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
      >
        {isLoading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <>
            Verify
            <ArrowRight size={16} />
          </>
        )}
      </button>

      {/* Resend */}
      <div className="mt-6 text-center">
        <p className="text-sm text-neutral-500">
          Didn&apos;t receive the code?{' '}
          {resendCooldown > 0 ? (
            <span className="text-neutral-400">
              Resend in {resendCooldown}s
            </span>
          ) : (
            <button
              onClick={handleResend}
              className="inline-flex items-center gap-1 text-neutral-900 font-medium hover:underline"
            >
              <RotateCw size={12} />
              Resend code
            </button>
          )}
        </p>
      </div>

      {/* Back to login */}
      <p className="mt-4 text-center">
        <Link
          href="/login"
          className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          ← Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-neutral-400" size={24} /></div>}>
      <VerifyForm />
    </Suspense>
  );
}
