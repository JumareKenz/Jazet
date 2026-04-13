import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '@jazet/database';
import { env } from '../lib/env';
import type {
  RegisterInput,
  LoginInput,
  VerifyOtpInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from '../lib/validators/auth';

// ─── Token helpers ─────────────────────────────────────────────────────────────

export function signAccessToken(userId: string, email: string): string {
  const opts: SignOptions = { expiresIn: env.JWT_EXPIRY as SignOptions['expiresIn'] };
  return jwt.sign({ userId, email }, env.JWT_SECRET, opts);
}

export function signRefreshToken(userId: string): string {
  const opts: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRY as SignOptions['expiresIn'] };
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, opts);
}

// ─── OTP helpers ───────────────────────────────────────────────────────────────

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function createOtp(target: string, purpose: VerifyOtpInput['purpose']): Promise<string> {
  // Invalidate any existing unused OTPs for this target+purpose
  await prisma.otpCode.updateMany({
    where: { target, purpose, used: false },
    data: { used: true },
  });

  const code = generateOtp();
  await prisma.otpCode.create({
    data: {
      target,
      code,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min
    },
  });

  return code;
}

// ─── Auth service ─────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    emailVerified: boolean;
    phoneVerified: boolean;
    loyaltyPoints: number;
    loyaltyTier: string;
  };
  tokens: AuthTokens;
  otpCode?: string; // only returned in dev for email verification
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw Object.assign(new Error('An account with this email already exists.'), {
      code: 'EMAIL_TAKEN',
      status: 409,
    });
  }

  if (input.phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (phoneTaken) {
      throw Object.assign(new Error('An account with this phone number already exists.'), {
        code: 'PHONE_TAKEN',
        status: 409,
      });
    }
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
    },
  });

  const [accessToken, rawRefresh] = [
    signAccessToken(user.id, user.email),
    signRefreshToken(user.id),
  ];

  const hashedRefresh = crypto.createHash('sha256').update(rawRefresh).digest('hex');
  const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: { userId: user.id, token: hashedRefresh, expiresAt: refreshExpiry },
  });

  // Generate email verification OTP
  const otpCode = await createOtp(user.email, 'VERIFY_EMAIL');

  if (env.NODE_ENV === 'development') {
    console.log(`\n📧 Email verification OTP for ${user.email}: ${otpCode}\n`);
  }

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      loyaltyPoints: user.loyaltyPoints,
      loyaltyTier: user.loyaltyTier,
    },
    tokens: { accessToken, refreshToken: rawRefresh },
    otpCode: env.NODE_ENV === 'development' ? otpCode : undefined,
  };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user) {
    throw Object.assign(new Error('Invalid email or password.'), {
      code: 'INVALID_CREDENTIALS',
      status: 401,
    });
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error('Invalid email or password.'), {
      code: 'INVALID_CREDENTIALS',
      status: 401,
    });
  }

  const [accessToken, rawRefresh] = [
    signAccessToken(user.id, user.email),
    signRefreshToken(user.id),
  ];

  const hashedRefresh = crypto.createHash('sha256').update(rawRefresh).digest('hex');
  const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: { userId: user.id, token: hashedRefresh, expiresAt: refreshExpiry },
  });

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      loyaltyPoints: user.loyaltyPoints,
      loyaltyTier: user.loyaltyTier,
    },
    tokens: { accessToken, refreshToken: rawRefresh },
  };
}

export async function logout(rawRefreshToken: string): Promise<void> {
  const hashed = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
  await prisma.refreshToken.deleteMany({ where: { token: hashed } });
}

export async function refresh(
  rawRefreshToken: string,
): Promise<{ accessToken: string; refreshToken: string }> {
  let payload: { userId: string };
  try {
    payload = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
  } catch {
    throw Object.assign(new Error('Refresh token invalid or expired.'), {
      code: 'TOKEN_INVALID',
      status: 401,
    });
  }

  const hashed = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
  const stored = await prisma.refreshToken.findUnique({ where: { token: hashed } });

  if (!stored || stored.expiresAt < new Date()) {
    throw Object.assign(new Error('Refresh token invalid or expired.'), {
      code: 'TOKEN_INVALID',
      status: 401,
    });
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user) {
    throw Object.assign(new Error('User not found.'), { code: 'NOT_FOUND', status: 404 });
  }

  // Rotation: delete old, issue new
  await prisma.refreshToken.delete({ where: { token: hashed } });

  const newAccessToken = signAccessToken(user.id, user.email);
  const newRawRefresh = signRefreshToken(user.id);
  const newHashed = crypto.createHash('sha256').update(newRawRefresh).digest('hex');

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: newHashed,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken: newAccessToken, refreshToken: newRawRefresh };
}

export async function verifyOtp(input: VerifyOtpInput): Promise<void> {
  const otp = await prisma.otpCode.findFirst({
    where: {
      target: input.target,
      code: input.code,
      purpose: input.purpose,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) {
    throw Object.assign(new Error('OTP is invalid or has expired.'), {
      code: 'OTP_INVALID',
      status: 400,
    });
  }

  await prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });

  if (input.purpose === 'VERIFY_EMAIL') {
    await prisma.user.updateMany({
      where: { email: input.target },
      data: { emailVerified: true },
    });
  } else if (input.purpose === 'VERIFY_PHONE') {
    await prisma.user.updateMany({
      where: { phone: input.target },
      data: { phoneVerified: true },
    });
  }
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<{ otpCode?: string }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Always respond success — don't reveal if email exists
  if (!user) return {};

  const otpCode = await createOtp(user.email, 'RESET_PASSWORD');

  if (env.NODE_ENV === 'development') {
    console.log(`\n🔑 Password reset OTP for ${user.email}: ${otpCode}\n`);
  }

  return { otpCode: env.NODE_ENV === 'development' ? otpCode : undefined };
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  // token here is the 6-digit OTP code carried through the reset flow
  // The frontend passes the OTP as `token` after verifyOtp succeeds
  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: input.token,
      resetPasswordExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    throw Object.assign(new Error('Reset token is invalid or has expired.'), {
      code: 'TOKEN_INVALID',
      status: 400,
    });
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetPasswordToken: null, resetPasswordExpiry: null },
  });

  // Invalidate all refresh tokens on password reset
  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
}

export async function issueResetToken(email: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await prisma.user.updateMany({
    where: { email },
    data: {
      resetPasswordToken: token,
      resetPasswordExpiry: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
  });
  return token;
}
