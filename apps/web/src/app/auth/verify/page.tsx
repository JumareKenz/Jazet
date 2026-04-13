'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { authApi, getApiError } from '@/lib/api';

export default function VerifyPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast((s) => s.add);

  const target = params.get('target') ?? '';
  const purpose = (params.get('purpose') ?? 'VERIFY_EMAIL') as
    | 'VERIFY_EMAIL'
    | 'VERIFY_PHONE'
    | 'RESET_PASSWORD';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const code = digits.join('');

  const handleDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/, '').slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...digits];
    pasted.split('').forEach((ch, i) => { if (i < 6) next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) { toast('Enter all 6 digits', 'error'); return; }
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ target, code, purpose });
      if (purpose === 'RESET_PASSWORD') {
        const resetToken = res.data.data.resetToken;
        router.push(`/auth/forgot-password?step=reset&token=${resetToken}`);
      } else {
        toast('Verified! Welcome to Jazet.', 'success');
        router.push('/measure');
      }
    } catch (err) {
      toast(getApiError(err), 'error');
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      if (purpose === 'RESET_PASSWORD') {
        await authApi.forgotPassword(target);
      }
      toast('A new code has been sent.', 'info');
      setCountdown(60);
    } catch (err) {
      toast(getApiError(err), 'error');
    } finally {
      setResending(false);
    }
  };

  const purposeLabel: Record<typeof purpose, string> = {
    VERIFY_EMAIL: 'email address',
    VERIFY_PHONE: 'phone number',
    RESET_PASSWORD: 'email address',
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-10">
        <p className="font-body text-2xs tracking-widest uppercase text-gold-pure mb-3">
          Verification
        </p>
        <h1 className="font-display text-3xl tracking-wide text-ivory">
          Enter your code
        </h1>
        <p className="font-body text-sm text-secondary mt-3 leading-relaxed">
          We sent a 6-digit code to your{' '}
          <span className="text-ivory">{purposeLabel[purpose]}</span>
          {target && <> (<span className="text-gold-pure">{target}</span>)</>}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-10">
        {/* OTP inputs */}
        <div className="flex gap-3 justify-center">
          {digits.map((digit, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <input
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                className={[
                  'w-12 h-14 text-center font-display text-xl tracking-widest',
                  'bg-surface border transition-all duration-200 outline-none',
                  'text-ivory',
                  digit
                    ? 'border-gold-pure shadow-gold-glow'
                    : 'border-gold focus:border-gold-pure',
                ].join(' ')}
                aria-label={`Digit ${i + 1}`}
              />
            </motion.div>
          ))}
        </div>

        {/* Progress indicator */}
        <div className="h-px bg-surface-raised overflow-hidden">
          <motion.div
            className="h-full bg-gold-pure"
            animate={{ width: `${(code.length / 6) * 100}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={loading}
          disabled={code.length < 6}
        >
          Verify Code
        </Button>

        <div className="text-center">
          {countdown > 0 ? (
            <p className="font-body text-sm text-muted">
              Resend code in{' '}
              <span className="text-secondary tabular-nums">{countdown}s</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-body text-sm text-gold-pure hover:text-gold-light
                         transition-colors disabled:opacity-40"
            >
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
