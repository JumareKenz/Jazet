import { Router, Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { prisma } from '@jazet/database';
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../lib/validators/auth';
import * as authService from '../services/auth.service';
import { requireAuth } from '../middleware/auth';
import { ok, created, fail } from '../lib/response';

const router: Router = Router();

const REFRESH_COOKIE = 'jazet_refresh';
const ACCESS_COOKIE = 'jazet_token';

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

// POST /api/v1/auth/register
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);

    res.cookie(ACCESS_COOKIE, result.tokens.accessToken, {
      ...cookieOpts,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie(REFRESH_COOKIE, result.tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return created(res, {
      user: result.user,
      ...(result.otpCode ? { _devOtp: result.otpCode } : {}),
    });
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    const e = err as { code?: string; status?: number; message?: string };
    if (e.status) return fail(res, e.status, e.code ?? 'ERROR', e.message ?? 'Error');
    return next(err);
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);

    res.cookie(ACCESS_COOKIE, result.tokens.accessToken, {
      ...cookieOpts,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie(REFRESH_COOKIE, result.tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ok(res, { user: result.user });
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    const e = err as { code?: string; status?: number; message?: string };
    if (e.status) return fail(res, e.status, e.code ?? 'ERROR', e.message ?? 'Error');
    return next(err);
  }
});

// POST /api/v1/auth/logout
router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (rawRefresh) await authService.logout(rawRefresh);

    res.clearCookie(ACCESS_COOKIE, cookieOpts);
    res.clearCookie(REFRESH_COOKIE, cookieOpts);

    return ok(res, { message: 'Logged out.' });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (!rawRefresh) return fail(res, 401, 'NO_REFRESH_TOKEN', 'No refresh token provided.');

    const tokens = await authService.refresh(rawRefresh);

    res.cookie(ACCESS_COOKIE, tokens.accessToken, { ...cookieOpts, maxAge: 15 * 60 * 1000 });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ok(res, { message: 'Tokens refreshed.' });
  } catch (err) {
    const e = err as { code?: string; status?: number; message?: string };
    if (e.status) return fail(res, e.status, e.code ?? 'ERROR', e.message ?? 'Error');
    return next(err);
  }
});

// POST /api/v1/auth/verify-otp
router.post('/verify-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = verifyOtpSchema.parse(req.body);
    await authService.verifyOtp(input);

    // If resetting password, issue a short-lived reset token
    if (input.purpose === 'RESET_PASSWORD') {
      const resetToken = await authService.issueResetToken(input.target);
      return ok(res, { resetToken });
    }

    return ok(res, { message: 'Verified successfully.' });
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    const e = err as { code?: string; status?: number; message?: string };
    if (e.status) return fail(res, e.status, e.code ?? 'ERROR', e.message ?? 'Error');
    return next(err);
  }
});

// POST /api/v1/auth/forgot-password
router.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    const result = await authService.forgotPassword(input);
    return ok(res, {
      message: 'If that email is registered, a reset code has been sent.',
      ...(result.otpCode ? { _devOtp: result.otpCode } : {}),
    });
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    return next(err);
  }
});

// POST /api/v1/auth/reset-password
router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = resetPasswordSchema.parse(req.body);
    await authService.resetPassword(input);
    return ok(res, { message: 'Password reset successfully. Please log in.' });
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    const e = err as { code?: string; status?: number; message?: string };
    if (e.status) return fail(res, e.status, e.code ?? 'ERROR', e.message ?? 'Error');
    return next(err);
  }
});

// GET /api/v1/auth/me  (protected)
router.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        emailVerified: true,
        phoneVerified: true,
        loyaltyPoints: true,
        loyaltyTier: true,
        avatarUrl: true,
        createdAt: true,
      },
    });
    if (!user) return fail(res, 404, 'NOT_FOUND', 'User not found.');
    return ok(res, { user });
  } catch (err) {
    return next(err);
  }
});

export default router;
