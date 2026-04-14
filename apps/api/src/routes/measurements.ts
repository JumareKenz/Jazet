import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ok, created, fail } from '../lib/response.js';
import {
  saveMeasurementSchema,
  updateMeasurementSchema,
  familyProfileSchema,
} from '../lib/validators/measurement.js';
import {
  getMeasurementPassport,
  saveMeasurementPassport,
  updateMeasurementPassport,
  upsertFamilyProfile,
  deleteFamilyProfile,
} from '../services/measurement.service.js';

const router: RouterType = Router();

// GET /measurements/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const passport = await getMeasurementPassport(req.user!.userId);
    return ok(res, passport ?? null);
  } catch (err) {
    next(err);
  }
});

// POST /measurements — create or replace full passport
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = saveMeasurementSchema.parse(req.body);
    const passport = await saveMeasurementPassport(req.user!.userId, data);
    return created(res, passport);
  } catch (err) {
    next(err);
  }
});

// PUT /measurements/me — partial update
router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const data = updateMeasurementSchema.parse(req.body);
    const passport = await updateMeasurementPassport(req.user!.userId, data);
    return ok(res, passport);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'NO_PASSPORT') {
      return fail(res, 'No measurement passport found. Create one first.', 404);
    }
    next(err);
  }
});

// POST /measurements/family — add or update a family profile
router.post('/family', requireAuth, async (req, res, next) => {
  try {
    const data = familyProfileSchema.parse(req.body);
    const profile = await upsertFamilyProfile(req.user!.userId, data);
    return created(res, profile);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'PROFILE_NOT_FOUND') {
      return fail(res, 'Family profile not found.', 404);
    }
    next(err);
  }
});

// DELETE /measurements/family/:id
router.delete('/family/:id', requireAuth, async (req, res, next) => {
  try {
    await deleteFamilyProfile(req.user!.userId, req.params.id);
    return ok(res, { deleted: true });
  } catch (err: unknown) {
    if (err instanceof Error && (err.message === 'NO_PASSPORT' || err.message === 'PROFILE_NOT_FOUND')) {
      return fail(res, 'Family profile not found.', 404);
    }
    next(err);
  }
});

export { router as measurementRouter };
