import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data.',
        details: err.flatten().fieldErrors,
      },
    });
    return;
  }

  if (err instanceof Error) {
    const isDev = process.env.NODE_ENV === 'development';
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: isDev ? err.message : 'An unexpected error occurred.',
      },
    });
    return;
  }

  res.status(500).json({ success: false, error: { code: 'UNKNOWN_ERROR', message: 'Unknown error.' } });
}
