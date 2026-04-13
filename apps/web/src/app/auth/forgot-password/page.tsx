'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { authApi, getApiError } from '@/lib/api';

const emailSchema = z.object({ email: z.string().email('Invalid email address') });
const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[0-9]/, 'Include a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ForgotPasswordPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast((s) => s.add);

  const step = params.get('step') ?? 'request';
  const resetToken = params.get('token') ?? '';

  // Step: request OTP
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [requesting, setRequesting] = useState(false);

  // Step: reset password
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });
  const [passErrors, setPassErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [resetting, setResetting] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = emailSchema.safeParse({ email });
    if (!result.success) {
      setEmailError(result.error.errors[0]?.message ?? 'Invalid email');
      return;
    }
    setRequesting(true);
    try {
      const res = await authApi.forgotPassword(email);
      if (res.data.data._devOtp) toast(`Dev OTP: ${res.data.data._devOtp}`, 'info');
      router.push(
        `/auth/verify?target=${encodeURIComponent(email)}&purpose=RESET_PASSWORD`,
      );
    } catch (err) {
      toast(getApiError(err), 'error');
    } finally {
      setRequesting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = resetSchema.safeParse(passwords);
    if (!result.success) {
      const errs: typeof passErrors = {};
      result.error.errors.forEach((e) => {
        const k = e.path[0] as keyof typeof passErrors;
        errs[k] = e.message;
      });
      setPassErrors(errs);
      return;
    }
    setResetting(true);
    try {
      await authApi.resetPassword({ token: resetToken, password: result.data.password });
      toast('Password reset! Please sign in.', 'success');
      router.push('/auth/login');
    } catch (err) {
      toast(getApiError(err), 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <AnimatePresence mode="wait">
        {step !== 'reset' ? (
          <motion.div
            key="request"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="mb-10">
              <p className="font-body text-2xs tracking-widest uppercase text-gold-pure mb-3">
                Password Reset
              </p>
              <h1 className="font-display text-3xl tracking-wide text-ivory">Forgot your password?</h1>
              <p className="font-body text-sm text-secondary mt-2 leading-relaxed">
                Enter your email and we&apos;ll send a 6-digit reset code.
              </p>
            </div>

            <form onSubmit={handleRequest} className="flex flex-col gap-8" noValidate>
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                error={emailError}
                autoComplete="email"
              />
              <Button type="submit" variant="primary" fullWidth loading={requesting}>
                Send Reset Code
              </Button>
              <Link
                href="/auth/login"
                className="font-body text-sm text-secondary text-center
                           hover:text-ivory transition-colors duration-200"
              >
                ← Back to sign in
              </Link>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="reset"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="mb-10">
              <p className="font-body text-2xs tracking-widest uppercase text-gold-pure mb-3">
                New Password
              </p>
              <h1 className="font-display text-3xl tracking-wide text-ivory">Create new password</h1>
              <p className="font-body text-sm text-secondary mt-2">
                Choose something strong and memorable.
              </p>
            </div>

            <form onSubmit={handleReset} className="flex flex-col gap-8" noValidate>
              <Input
                label="New Password"
                type="password"
                value={passwords.password}
                onChange={(e) => {
                  setPasswords((p) => ({ ...p, password: e.target.value }));
                  setPassErrors((p) => ({ ...p, password: undefined }));
                }}
                error={passErrors.password}
                autoComplete="new-password"
              />
              <Input
                label="Confirm Password"
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) => {
                  setPasswords((p) => ({ ...p, confirmPassword: e.target.value }));
                  setPassErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                error={passErrors.confirmPassword}
                autoComplete="new-password"
              />
              <Button type="submit" variant="primary" fullWidth loading={resetting}>
                Reset Password
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
