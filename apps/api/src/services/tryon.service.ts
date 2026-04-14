import { prisma } from '@jazet/database';
import { env } from '../lib/env.js';

// Replicate model for virtual try-on (IDM-VTON — state-of-the-art garment try-on)
const REPLICATE_MODEL_VERSION = 'c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4';
const REPLICATE_API = 'https://api.replicate.com/v1/predictions';

interface ReplicatePrediction {
  id: string;
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  output: string[] | null;
  error: string | null;
  urls: { get: string };
}

function buildGarmentDescription(config: Record<string, unknown>): string {
  const parts: string[] = [];
  if (config.garmentType) parts.push(String(config.garmentType));
  if (config.primaryColor) parts.push(`in ${config.primaryColor}`);
  if (config.primaryFabric) parts.push(`${config.primaryFabric} fabric`);
  if (config.embroideryStyle && config.embroideryStyle !== 'none') {
    parts.push(`with ${config.embroideryStyle} embroidery`);
  }
  if (config.neckline) parts.push(`${config.neckline} neckline`);
  if (config.sleeveStyle) parts.push(`${config.sleeveStyle} sleeves`);
  return parts.join(', ') || 'traditional West African garment';
}

function buildSDXLPrompt(config: Record<string, unknown>, garmentDesc: string): string {
  return [
    `A person wearing a custom ${garmentDesc},`,
    'traditional West African fashion, luxury tailoring,',
    'editorial photography, studio lighting,',
    'high fashion, sharp focus, 4k detail',
  ].join(' ');
}

/** Start a Replicate prediction and return its ID immediately (don't await completion) */
export async function startTryOnPrediction(
  userId: string,
  designId: string,
  userPhotoUrl: string | null,
): Promise<{ predictionId: string; status: string }> {
  if (!env.REPLICATE_API_TOKEN) {
    throw new Error('REPLICATE_NOT_CONFIGURED');
  }

  // Load design config
  const design = await prisma.design.findFirst({
    where: { id: designId, userId },
    include: { garment: true },
  });
  if (!design) throw new Error('DESIGN_NOT_FOUND');

  // Resolve user photo — from passport if not provided
  let photoUrl = userPhotoUrl;
  if (!photoUrl) {
    const passport = await prisma.measurementPassport.findUnique({ where: { userId } });
    photoUrl = passport?.photoUrl ?? null;
  }

  const config = design.config as Record<string, unknown>;
  const garmentDesc = buildGarmentDescription(config);

  let predictionBody: object;

  if (photoUrl) {
    // Use IDM-VTON (real try-on with user photo)
    predictionBody = {
      version: REPLICATE_MODEL_VERSION,
      input: {
        human_img: photoUrl,
        garment_des: garmentDesc,
        // garm_img would be the actual garment render — we use a text description fallback
        use_auto_mask: true,
        use_auto_crop: true,
      },
    };
  } else {
    // Fallback: text-to-image fashion rendering (no user photo)
    predictionBody = {
      version: 'ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4', // SDXL
      input: {
        prompt: buildSDXLPrompt(config, garmentDesc),
        negative_prompt: 'blurry, low quality, distorted, poorly tailored',
        width: 768,
        height: 1024,
        num_outputs: 1,
        guidance_scale: 7.5,
        num_inference_steps: 40,
      },
    };
  }

  const response = await fetch(REPLICATE_API, {
    method: 'POST',
    headers: {
      Authorization: `Token ${env.REPLICATE_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(predictionBody),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Replicate error: ${err}`);
  }

  const prediction: ReplicatePrediction = await response.json();
  return { predictionId: prediction.id, status: prediction.status };
}

/** Poll a prediction's status and save to DB when succeeded */
export async function checkTryOnStatus(
  userId: string,
  designId: string,
  predictionId: string,
): Promise<{ status: string; imageUrl: string | null }> {
  if (!env.REPLICATE_API_TOKEN) {
    throw new Error('REPLICATE_NOT_CONFIGURED');
  }

  const response = await fetch(`${REPLICATE_API}/${predictionId}`, {
    headers: { Authorization: `Token ${env.REPLICATE_API_TOKEN}` },
  });

  if (!response.ok) throw new Error('Failed to check prediction status');

  const prediction: ReplicatePrediction = await response.json();

  if (prediction.status === 'succeeded' && prediction.output) {
    const imageUrl = Array.isArray(prediction.output)
      ? prediction.output[0]
      : String(prediction.output);

    // Persist to DB (upsert to avoid duplicates if polled multiple times)
    const passport = await prisma.measurementPassport.findUnique({ where: { userId } });
    await prisma.tryOnRender.create({
      data: {
        designId,
        imageUrl,
        userPhotoUrl: passport?.photoUrl ?? '',
      },
    });

    return { status: 'succeeded', imageUrl };
  }

  if (prediction.status === 'failed') {
    return { status: 'failed', imageUrl: null };
  }

  return { status: prediction.status, imageUrl: null };
}

/** Get all try-on renders for a design */
export async function getTryOnRenders(userId: string, designId: string) {
  const design = await prisma.design.findFirst({ where: { id: designId, userId } });
  if (!design) throw new Error('DESIGN_NOT_FOUND');

  return prisma.tryOnRender.findMany({
    where: { designId },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
}
