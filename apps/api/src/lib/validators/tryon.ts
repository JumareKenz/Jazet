import { z } from 'zod';

export const generateTryOnSchema = z.object({
  designId: z.string().cuid(),
  userPhotoUrl: z.string().url().optional(), // overrides passport photo
});

export const tryOnStatusSchema = z.object({
  predictionId: z.string().min(1),
});

export type GenerateTryOnInput = z.infer<typeof generateTryOnSchema>;
