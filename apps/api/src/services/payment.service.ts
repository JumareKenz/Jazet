import { env } from '../lib/env.js';
import { prisma } from '@jazet/database';
import { confirmOrderPaid } from './order.service.js';
import { notifyOrderConfirmed } from './notification.service.js';

const PAYSTACK_BASE = 'https://api.paystack.co';

interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  data: {
    status: 'success' | 'failed' | 'abandoned' | 'pending';
    reference: string;
    amount: number; // in kobo
    metadata?: Record<string, unknown>;
  };
}

function paystackHeaders() {
  if (!env.PAYSTACK_SECRET_KEY) throw new Error('PAYSTACK_NOT_CONFIGURED');
  return {
    Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

/** Initialize a Paystack payment — returns the hosted checkout URL */
export async function initializePayment(
  orderId: string,
  email: string,
  amountNaira: number,
): Promise<{ authorizationUrl: string; reference: string }> {
  const amountKobo = Math.round(amountNaira * 100);

  const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: paystackHeaders(),
    body: JSON.stringify({
      email,
      amount: amountKobo,
      currency: 'NGN',
      reference: `JZ-${orderId}-${Date.now()}`,
      metadata: { orderId, platform: 'jazet' },
      callback_url: `${env.FRONTEND_URL}/checkout/success`,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Paystack init failed: ${err}`);
  }

  const data: PaystackInitResponse = await response.json();
  if (!data.status) throw new Error(data.message);

  return {
    authorizationUrl: data.data.authorization_url,
    reference: data.data.reference,
  };
}

/** Verify a Paystack payment by reference and confirm order if paid */
export async function verifyPayment(reference: string): Promise<{
  status: string;
  orderId: string | null;
  amountPaid: number;
}> {
  const response = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: paystackHeaders(),
  });

  if (!response.ok) throw new Error('Verification request failed');

  const data: PaystackVerifyResponse = await response.json();
  const tx = data.data;

  const orderId = (tx.metadata?.orderId as string) ?? null;

  if (tx.status === 'success' && orderId) {
    await confirmOrderPaid(orderId, reference);

    // Award loyalty points: 1 point per ₦100 spent
    const amountNaira = tx.amount / 100;
    const points = Math.floor(amountNaira / 100);
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { phone: true, firstName: true } },
        design: { include: { garment: { select: { name: true } } } },
      },
    });
    if (order) {
      await prisma.user.update({
        where: { id: order.userId },
        data: { loyaltyPoints: { increment: points } },
      });
      // Send WhatsApp confirmation (fire-and-forget)
      if (order.user.phone) {
        const ref = `JZ-${orderId.slice(-8).toUpperCase()}`;
        notifyOrderConfirmed(
          order.user.phone,
          ref,
          order.design.garment.name,
          order.estimatedDelivery,
        ).catch(console.error);
      }
    }
  }

  return {
    status: tx.status,
    orderId,
    amountPaid: tx.amount / 100,
  };
}
