import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ok, created, fail } from '../lib/response.js';
import { createOrderSchema, verifyPaymentSchema } from '../lib/validators/order.js';
import {
  createOrder,
  getOrder,
  listOrders,
  getPricingBreakdown,
} from '../services/order.service.js';
import { initializePayment, verifyPayment } from '../services/payment.service.js';
import { prisma } from '@jazet/database';

const router: RouterType = Router();

// GET /orders — list user's orders
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const orders = await listOrders(req.user!.userId);
    return ok(res, orders);
  } catch (err) {
    next(err);
  }
});

// GET /orders/:id — get single order
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await getOrder(req.user!.userId, req.params.id);
    return ok(res, order);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'ORDER_NOT_FOUND') {
      return fail(res, 'Order not found.', 404);
    }
    next(err);
  }
});

// GET /orders/pricing/:designId — get pricing breakdown before creating order
router.get('/pricing/:designId', requireAuth, async (req, res, next) => {
  try {
    const express = req.query.express === 'true';
    const breakdown = await getPricingBreakdown(req.user!.userId, req.params.designId, express);
    return ok(res, breakdown);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DESIGN_NOT_FOUND') {
      return fail(res, 'Design not found.', 404);
    }
    next(err);
  }
});

// POST /orders — create order + initialize Paystack payment
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const input = createOrderSchema.parse(req.body);
    const { order } = await createOrder(req.user!.userId, input);

    // Get user email for Paystack
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { email: true },
    });
    if (!user) return fail(res, 'User not found.', 404);

    const payment = await initializePayment(order.id, user.email, order.totalAmount);
    return created(res, { order, payment });
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message === 'DESIGN_NOT_FOUND') return fail(res, 'Design not found.', 404);
      if (err.message === 'NO_MEASUREMENT_PASSPORT') {
        return fail(res, 'Please complete your measurements before ordering.', 400);
      }
      if (err.message === 'PAYSTACK_NOT_CONFIGURED') {
        return fail(res, 'Payment service unavailable.', 503);
      }
    }
    next(err);
  }
});

// GET /orders/verify/:reference — verify Paystack payment
router.get('/verify/:reference', requireAuth, async (req, res, next) => {
  try {
    const { reference } = verifyPaymentSchema.parse({ reference: req.params.reference });
    const result = await verifyPayment(reference);
    return ok(res, result);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'PAYSTACK_NOT_CONFIGURED') {
      return fail(res, 'Payment service unavailable.', 503);
    }
    next(err);
  }
});

export { router as orderRouter };
