import { env } from '../lib/env.js';

const WA_API = `https://graph.facebook.com/v18.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

interface WhatsAppTextMessage {
  messaging_product: 'whatsapp';
  to: string;
  type: 'text';
  text: { body: string };
}

async function sendWhatsApp(to: string, body: string): Promise<void> {
  if (!env.WHATSAPP_API_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    // Log only — don't throw so the main flow isn't blocked
    console.log(`[WhatsApp] Would send to ${to}: ${body}`);
    return;
  }

  const message: WhatsAppTextMessage = {
    messaging_product: 'whatsapp',
    to: to.replace(/\s/g, ''),
    type: 'text',
    text: { body },
  };

  const res = await fetch(WA_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`[WhatsApp] Failed to send: ${err}`);
  }
}

// ─── Event templates ──────────────────────────────────────────────────────────

export async function notifyOrderConfirmed(
  phone: string,
  orderRef: string,
  garmentName: string,
  estimatedDelivery: Date | null,
) {
  const delivery = estimatedDelivery
    ? estimatedDelivery.toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })
    : '21 days';

  await sendWhatsApp(
    phone,
    `Hello! Your Jazet order *${orderRef}* has been confirmed 🎩\n\n` +
    `Garment: ${garmentName}\n` +
    `Estimated delivery: ${delivery}\n\n` +
    `We'll keep you updated at every stage. Thank you for choosing Jazet!`,
  );
}

export async function notifyProductionStarted(
  phone: string,
  orderRef: string,
  garmentName: string,
) {
  await sendWhatsApp(
    phone,
    `Great news! Your ${garmentName} (Order *${orderRef}*) is now being crafted by your dedicated Jazet tailor 🪡\n\n` +
    `We'll notify you when quality check is complete.`,
  );
}

export async function notifyQualityCheck(phone: string, orderRef: string) {
  await sendWhatsApp(
    phone,
    `Your Jazet garment (Order *${orderRef}*) has passed final quality inspection ✦\n\n` +
    `It's being prepared for dispatch. Delivery details will follow shortly.`,
  );
}

export async function notifyShipped(
  phone: string,
  orderRef: string,
  trackingId: string | null,
  trackingUrl: string | null,
) {
  const trackingInfo = trackingId
    ? `\nTracking: ${trackingUrl ?? trackingId}`
    : '';
  await sendWhatsApp(
    phone,
    `Your Jazet order *${orderRef}* is on its way! 📦${trackingInfo}\n\n` +
    `Expect delivery within the next 24-48 hours.`,
  );
}

export async function notifyDelivered(phone: string, orderRef: string) {
  await sendWhatsApp(
    phone,
    `Your Jazet garment (Order *${orderRef}*) has been delivered! 🌟\n\n` +
    `We hope you love it. Share your look and tag us — we'd love to see you in it!\n\n` +
    `Need any alterations? Reply to this message and we'll arrange it.`,
  );
}

export async function notifyOccasionReminder(
  phone: string,
  occasionName: string,
  daysUntil: number,
) {
  await sendWhatsApp(
    phone,
    `Hello! Your *${occasionName}* is in ${daysUntil} days 📅\n\n` +
    `Now is the perfect time to design your outfit. A traditional garment takes ~21 days to craft.\n\n` +
    `Open Jazet to start designing: ${env.FRONTEND_URL}/design`,
  );
}
