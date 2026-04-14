import { prisma } from '@jazet/database';
import type { CreateOrderInput } from '../lib/validators/order.js';

const EXPRESS_DELIVERY_FEE = 5000;   // ₦5,000
const BASE_EMBROIDERY_PRICE: Record<number, number> = {
  1: 0, 2: 2000, 3: 5000, 4: 10000, 5: 18000,
};

/** Compute total order amount from design config + options */
function computeTotal(
  basePrice: number,
  config: Record<string, unknown>,
  expressDelivery: boolean,
): number {
  let total = basePrice;

  // Embroidery complexity surcharge
  const embroidery = String(config.embroideryStyle ?? '');
  if (embroidery.includes('elaborate') || embroidery.includes('full')) total += 18000;
  else if (embroidery.includes('bold') || embroidery.includes('dense')) total += 10000;
  else if (embroidery.includes('minimal') || embroidery.includes('subtle')) total += 2000;

  // Premium fabric surcharge
  const fabric = String(config.primaryFabric ?? '');
  if (/aso.?oke/i.test(fabric)) total += 15000;
  else if (/lace/i.test(fabric)) total += 12000;
  else if (/brocade/i.test(fabric)) total += 8000;
  else if (/swiss/i.test(fabric)) total += 5000;

  if (expressDelivery) total += EXPRESS_DELIVERY_FEE;

  return total;
}

export async function createOrder(userId: string, data: CreateOrderInput) {
  // Verify design ownership
  const design = await prisma.design.findFirst({
    where: { id: data.designId, userId },
    include: { garment: true },
  });
  if (!design) throw new Error('DESIGN_NOT_FOUND');

  // Verify measurement passport exists
  const passport = await prisma.measurementPassport.findUnique({ where: { userId } });
  if (!passport) throw new Error('NO_MEASUREMENT_PASSPORT');

  const config = design.config as Record<string, unknown>;
  const totalAmount = computeTotal(design.garment.basePrice, config, data.expressDelivery);

  // Pick a tailor with capacity
  const tailor = await prisma.tailor.findFirst({
    where: {
      certified: true,
      specialties: { has: String(config.garmentType ?? '') },
    },
    orderBy: { rating: 'desc' },
  });

  const estimatedDays = data.expressDelivery ? 7 : 21;
  const estimatedDelivery = new Date(Date.now() + estimatedDays * 24 * 60 * 60 * 1000);

  const order = await prisma.order.create({
    data: {
      userId,
      designId: data.designId,
      measurementId: passport.id,
      tailorId: tailor?.id ?? null,
      totalAmount,
      deliveryAddress: data.deliveryAddress as object,
      specialInstructions: data.specialInstructions,
      estimatedDelivery,
    },
    include: {
      design: { include: { garment: true } },
      tailor: { select: { id: true, name: true, location: true } },
    },
  });

  return { order, totalAmount };
}

export async function getOrder(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      design: { include: { garment: true } },
      tailor: { select: { id: true, name: true, location: true, phone: true } },
      deliveryTracking: true,
    },
  });
  if (!order) throw new Error('ORDER_NOT_FOUND');
  return order;
}

export async function listOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: {
      design: { include: { garment: { select: { name: true, imageUrl: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function confirmOrderPaid(orderId: string, paystackRef: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status: 'CONFIRMED', paystackRef },
  });
}

export async function getPricingBreakdown(userId: string, designId: string, expressDelivery: boolean) {
  const design = await prisma.design.findFirst({
    where: { id: designId, userId },
    include: { garment: true },
  });
  if (!design) throw new Error('DESIGN_NOT_FOUND');

  const config = design.config as Record<string, unknown>;
  const basePrice = design.garment.basePrice;

  const embroidery = String(config.embroideryStyle ?? '');
  let embroiderySurcharge = 0;
  if (embroidery.includes('elaborate') || embroidery.includes('full')) embroiderySurcharge = 18000;
  else if (embroidery.includes('bold') || embroidery.includes('dense')) embroiderySurcharge = 10000;
  else if (embroidery.includes('minimal') || embroidery.includes('subtle')) embroiderySurcharge = 2000;

  const fabric = String(config.primaryFabric ?? '');
  let fabricSurcharge = 0;
  if (/aso.?oke/i.test(fabric)) fabricSurcharge = 15000;
  else if (/lace/i.test(fabric)) fabricSurcharge = 12000;
  else if (/brocade/i.test(fabric)) fabricSurcharge = 8000;
  else if (/swiss/i.test(fabric)) fabricSurcharge = 5000;

  const deliveryFee = expressDelivery ? EXPRESS_DELIVERY_FEE : 0;
  const total = basePrice + embroiderySurcharge + fabricSurcharge + deliveryFee;

  return {
    garmentName: design.garment.name,
    basePrice,
    embroideryLabel: embroidery || 'Standard',
    embroiderySurcharge,
    fabricLabel: fabric || 'Standard',
    fabricSurcharge,
    expressDelivery,
    deliveryFee,
    total,
  };
}
