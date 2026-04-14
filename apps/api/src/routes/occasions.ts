import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { ok, created, fail } from '../lib/response.js';
import { prisma } from '@jazet/database';

const router: RouterType = Router();

const occasionSchema = z.object({
  name: z.string().min(1).max(100),
  date: z.string().datetime(),
  notifyDaysBefore: z.number().int().min(1).max(90).default(21),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const occasions = await prisma.occasion.findMany({
      where: { userId: req.user!.userId },
      orderBy: { date: 'asc' },
    });
    return ok(res, occasions);
  } catch (err) { next(err); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = occasionSchema.parse(req.body);
    const occasion = await prisma.occasion.create({
      data: { userId: req.user!.userId, ...data, date: new Date(data.date) },
    });
    return created(res, occasion);
  } catch (err) { next(err); }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const data = occasionSchema.partial().parse(req.body);
    const existing = await prisma.occasion.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) return fail(res, 'Occasion not found.', 404);
    const updated = await prisma.occasion.update({
      where: { id: req.params.id },
      data: { ...data, ...(data.date ? { date: new Date(data.date) } : {}) },
    });
    return ok(res, updated);
  } catch (err) { next(err); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await prisma.occasion.findFirst({ where: { id: req.params.id, userId: req.user!.userId } });
    if (!existing) return fail(res, 'Occasion not found.', 404);
    await prisma.occasion.delete({ where: { id: req.params.id } });
    return ok(res, { deleted: true });
  } catch (err) { next(err); }
});

export { router as occasionRouter };
