'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth';
import { useToast } from '@/components/ui/Toast';
import { getApiError } from '@/lib/api';

const schema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    phone: z
      .string()
      .regex(/^\+234\d{10}$/, 'Format: +234XXXXXXXXXX')
      .or(z.literal(''))
      .optional(),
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

type FormData = z.infer<typeof schema>;
type Errors = Partial<Record<keyof FormData, string>>;

export default function SignupPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const toast = useToast((s) => s.add);

  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Errors = {};
      result.error.errors.forEach((err) => {
        const key = err.path[0] as keyof FormData;
        fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const { firstName, lastName, email, phone, password } = result.data;
      const res = await register({
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        password,
      });

      // In dev, show OTP in toast so it's visible
      if (res._devOtp) {
        toast(`Dev OTP: ${res._devOtp}`, 'info');
      }

      // Redirect to verify email
      router.push(`/auth/verify?target=${encodeURIComponent(email)}&purpose=VERIFY_EMAIL`);
    } catch (err) {
      toast(getApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-10">
        <p className="font-body text-2xs tracking-widest uppercase text-gold-pure mb-3">
          Create Account
        </p>
        <h1 className="font-display text-3xl tracking-wide text-ivory">
          Begin your journey
        </h1>
        <p className="font-body text-sm text-secondary mt-2">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-gold-pure hover:text-gold-light transition-colors">
            Sign in
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-7" noValidate>
        <div className="grid grid-cols-2 gap-6">
          <Input
            label="First Name"
            value={form.firstName}
            onChange={set('firstName')}
            error={errors.firstName}
            autoComplete="given-name"
          />
          <Input
            label="Last Name"
            value={form.lastName}
            onChange={set('lastName')}
            error={errors.lastName}
            autoComplete="family-name"
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          autoComplete="email"
        />

        <Input
          label="Phone (optional) — +234XXXXXXXXXX"
          type="tel"
          value={form.phone ?? ''}
          onChange={set('phone')}
          error={errors.phone}
          autoComplete="tel"
        />

        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          autoComplete="new-password"
        />

        <Input
          label="Confirm Password"
          type="password"
          value={form.confirmPassword}
          onChange={set('confirmPassword')}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        {/* Password strength hint */}
        <PasswordStrength password={form.password} />

        <Button type="submit" variant="primary" fullWidth loading={loading} className="mt-2">
          Create Account
        </Button>

        <p className="font-body text-2xs text-muted text-center leading-relaxed">
          By creating an account you agree to our{' '}
          <Link href="/terms" className="text-secondary hover:text-ivory transition-colors">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-secondary hover:text-ivory transition-colors">
            Privacy Policy
          </Link>
        </p>
      </form>
    </div>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
  ];
  if (!password) return null;
  return (
    <div className="flex gap-4">
      {checks.map(({ label, ok }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
              ok ? 'bg-emerald' : 'bg-surface-raised'
            }`}
          />
          <span className={`font-body text-2xs transition-colors ${ok ? 'text-emerald' : 'text-muted'}`}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
