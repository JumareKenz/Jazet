import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ok, created, fail } from '../lib/response.js';
import {
  createDesignSchema,
  updateDesignSchema,
  chatMessageSchema,
  quizAnswersSchema,
  inspirationLikesSchema,
} from '../lib/validators/design.js';
import {
  listDesigns,
  getDesign,
  createDesign,
  updateDesign,
  deleteDesign,
  listGarmentTemplates,
  listFabrics,
} from '../services/design.service.js';
import { chatWithStylist, generateDesignFromQuiz, generateDesignFromInspiration } from '../services/ai.service.js';

const router: RouterType = Router();

// ─── Catalog (public) ─────────────────────────────────────────────────────────

router.get('/garments', async (_req, res, next) => {
  try {
    const garments = await listGarmentTemplates();
    return ok(res, garments);
  } catch (err) {
    next(err);
  }
});

router.get('/fabrics', async (_req, res, next) => {
  try {
    const fabrics = await listFabrics();
    return ok(res, fabrics);
  } catch (err) {
    next(err);
  }
});

// ─── Design CRUD (authenticated) ─────────────────────────────────────────────

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const designs = await listDesigns(req.user!.userId);
    return ok(res, designs);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const design = await getDesign(req.user!.userId, req.params.id);
    return ok(res, design);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DESIGN_NOT_FOUND') {
      return fail(res, 'Design not found.', 404);
    }
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = createDesignSchema.parse(req.body);
    const design = await createDesign(req.user!.userId, data);
    return created(res, design);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'GARMENT_NOT_FOUND') {
      return fail(res, 'Garment template not found.', 404);
    }
    next(err);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const data = updateDesignSchema.parse(req.body);
    const design = await updateDesign(req.user!.userId, req.params.id, data);
    return ok(res, design);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DESIGN_NOT_FOUND') {
      return fail(res, 'Design not found.', 404);
    }
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await deleteDesign(req.user!.userId, req.params.id);
    return ok(res, { deleted: true });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DESIGN_NOT_FOUND') {
      return fail(res, 'Design not found.', 404);
    }
    next(err);
  }
});

// ─── AI endpoints ─────────────────────────────────────────────────────────────

// POST /designs/ai/chat — send a chat message to the AI stylist
router.post('/ai/chat', requireAuth, async (req, res, next) => {
  try {
    const { message, chatHistory, currentConfig } = chatMessageSchema.parse(req.body);

    const result = await chatWithStylist(
      chatHistory ?? [],
      message,
    );

    return ok(res, result);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'ANTHROPIC_API_KEY not configured') {
      return fail(res, 'AI service not configured. Please contact support.', 503);
    }
    next(err);
  }
});

// POST /designs/ai/quiz — generate design from quiz answers
router.post('/ai/quiz', requireAuth, async (req, res, next) => {
  try {
    const answers = quizAnswersSchema.parse(req.body);
    const config = await generateDesignFromQuiz(answers);
    return ok(res, { config });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'ANTHROPIC_API_KEY not configured') {
      return fail(res, 'AI service not configured.', 503);
    }
    next(err);
  }
});

// POST /designs/ai/inspiration — generate design from liked outfits
router.post('/ai/inspiration', requireAuth, async (req, res, next) => {
  try {
    const data = inspirationLikesSchema.parse(req.body);
    const config = await generateDesignFromInspiration(data);
    return ok(res, { config });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'ANTHROPIC_API_KEY not configured') {
      return fail(res, 'AI service not configured.', 503);
    }
    next(err);
  }
});

export { router as designRouter };
