import { Router } from 'express';
import type { Router as RouterType, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { ok, fail } from '../lib/response.js';
import { prisma } from '@jazet/database';

const router: RouterType = Router();

/** Middleware: verify the authenticated user is a registered tailor */
async function requireTailor(req: Request, res: Response, next: NextFunction) {
  const tailor = await prisma.tailor.findFirst({ where: { email: req.user!.email } });
  if (!tailor) return fail(res, 'Tailor account not found.', 403);
  (req as Request & { tailor: typeof tailor }).tailor = tailor;
  next();
}

const updateStageSchema = z.object({
  productionStage: z.enum(['CUT', 'SEWN', 'QUALITY_CHECK', 'READY']).optional(),
  status: z.enum(['IN_PRODUCTION', 'QUALITY_CHECK', 'SHIPPED', 'DELIVERED']).optional(),
});

// GET /tailor/orders — tailor's assigned orders
router.get('/orders', requireAuth, requireTailor, async (req, res, next) => {
  try {
    const tailor = (req as Request & { tailor: { id: string } }).tailor;
    const orders = await prisma.order.findMany({
      where: { tailorId: tailor.id, status: { notIn: ['DELIVERED', 'CANCELLED'] } },
      include: {
        user: { select: { firstName: true, lastName: true, phone: true } },
        design: { include: { garment: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return ok(res, orders);
  } catch (err) { next(err); }
});

// GET /tailor/orders/:id — single order details
router.get('/orders/:id', requireAuth, requireTailor, async (req, res, next) => {
  try {
    const tailor = (req as Request & { tailor: { id: string } }).tailor;
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, tailorId: tailor.id },
      include: {
        user: { select: { firstName: true, lastName: true, phone: true, email: true } },
        design: { include: { garment: true } },
      },
    });
    if (!order) return fail(res, 'Order not found.', 404);
    return ok(res, order);
  } catch (err) { next(err); }
});

// PATCH /tailor/orders/:id/stage — update production stage
router.patch('/orders/:id/stage', requireAuth, requireTailor, async (req, res, next) => {
  try {
    const tailor = (req as Request & { tailor: { id: string } }).tailor;
    const { productionStage, status } = updateStageSchema.parse(req.body);

    const existing = await prisma.order.findFirst({ where: { id: req.params.id, tailorId: tailor.id } });
    if (!existing) return fail(res, 'Order not found.', 404);

    const updated = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        ...(productionStage && { productionStage }),
        ...(status && { status }),
      },
    });
    return ok(res, updated);
  } catch (err) { next(err); }
});

export { router as tailorRouter };
