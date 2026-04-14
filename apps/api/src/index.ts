import './lib/env'; // validate env at startup
import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './lib/env';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './routes/auth';
import { measurementRouter } from './routes/measurements';
import { designRouter } from './routes/designs';
import { tryOnRouter } from './routes/tryon';
import { orderRouter } from './routes/orders';
import { occasionRouter } from './routes/occasions';
import { tailorRouter } from './routes/tailor';

const app: Express = express();

// ─── Security middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate limiting ─────────────────────────────────────────────────────────────
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
const generalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false });

app.use('/api/v1/auth', authLimiter);
app.use('/api/v1', generalLimiter);

// ─── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'jazet-api' }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/measurements', measurementRouter);
app.use('/api/v1/designs', designRouter);
app.use('/api/v1/tryon', tryOnRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/occasions', occasionRouter);
app.use('/api/v1/tailor', tailorRouter);
// app.use('/api/v1/payments', paymentRouter);
// app.use('/api/v1/profile', profileRouter);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
});

// ─── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ─────────────────────────────────────────────────────────────────────
app.listen(env.PORT, () => {
  console.log(`🚀 Jazet API running on http://localhost:${env.PORT}`);
  console.log(`   Environment: ${env.NODE_ENV}`);
});

export type { Express };
export default app;
