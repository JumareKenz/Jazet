import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ok, created, fail } from '../lib/response.js';
import { generateTryOnSchema } from '../lib/validators/tryon.js';
import {
  startTryOnPrediction,
  checkTryOnStatus,
  getTryOnRenders,
} from '../services/tryon.service.js';

const router: RouterType = Router();

// POST /tryon/generate — kick off a Replicate prediction
router.post('/generate', requireAuth, async (req, res, next) => {
  try {
    const { designId, userPhotoUrl } = generateTryOnSchema.parse(req.body);
    const result = await startTryOnPrediction(req.user!.userId, designId, userPhotoUrl ?? null);
    return created(res, result);
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message === 'REPLICATE_NOT_CONFIGURED') {
        return fail(res, 'Try-on service is not available. Please contact support.', 503);
      }
      if (err.message === 'DESIGN_NOT_FOUND') {
        return fail(res, 'Design not found.', 404);
      }
    }
    next(err);
  }
});

// GET /tryon/status/:predictionId — poll prediction status
router.get('/status/:predictionId', requireAuth, async (req, res, next) => {
  try {
    const { designId } = req.query;
    if (!designId || typeof designId !== 'string') {
      return fail(res, 'designId query param is required.', 400);
    }
    const result = await checkTryOnStatus(
      req.user!.userId,
      designId,
      req.params.predictionId,
    );
    return ok(res, result);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'REPLICATE_NOT_CONFIGURED') {
      return fail(res, 'Try-on service is not available.', 503);
    }
    next(err);
  }
});

// GET /tryon/renders/:designId — fetch saved renders
router.get('/renders/:designId', requireAuth, async (req, res, next) => {
  try {
    const renders = await getTryOnRenders(req.user!.userId, req.params.designId);
    return ok(res, renders);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DESIGN_NOT_FOUND') {
      return fail(res, 'Design not found.', 404);
    }
    next(err);
  }
});

export { router as tryOnRouter };
