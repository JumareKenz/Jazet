import { z } from 'zod';

export const designConfigSchema = z.object({
  garmentType: z.string().min(1),
  primaryFabric: z.string().optional(),
  primaryColor: z.string().optional(),
  secondaryFabric: z.string().nullable().optional(),
  secondaryColor: z.string().nullable().optional(),
  embroideryStyle: z.string().optional(),
  embroideryPlacement: z.array(z.string()).optional(),
  embroideryColor: z.string().optional(),
  neckline: z.string().optional(),
  sleeveStyle: z.string().optional(),
  garmentLength: z.string().optional(),
  liningColor: z.string().optional(),
  monogram: z.string().nullable().optional(),
  specialInstructions: z.string().nullable().optional(),
  designComplete: z.boolean().default(false),
});

export const createDesignSchema = z.object({
  garmentId: z.string().cuid(),
  name: z.string().max(100).optional(),
  designSource: z.enum(['CHAT', 'QUIZ', 'INSPIRATION', 'MIXED']).default('CHAT'),
  config: designConfigSchema,
  aiPromptUsed: z.string().optional(),
  chatHistory: z.array(z.unknown()).optional(),
});

export const updateDesignSchema = z.object({
  name: z.string().max(100).optional(),
  config: designConfigSchema.partial().optional(),
  chatHistory: z.array(z.unknown()).optional(),
});

export const chatMessageSchema = z.object({
  designId: z.string().cuid().optional(),
  garmentId: z.string().cuid().optional(),
  message: z.string().min(1).max(2000),
  chatHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      }),
    )
    .optional(),
  currentConfig: designConfigSchema.partial().optional(),
});

export const quizAnswersSchema = z.object({
  occasion: z.string(),
  vibe: z.string(),
  colorFamily: z.string(),
  embroideryBoldness: z.number().min(1).max(5),
  garmentType: z.string(),
});

export const inspirationLikesSchema = z.object({
  likedItems: z.array(
    z.object({
      garmentType: z.string(),
      primaryColor: z.string(),
      embroideryStyle: z.string(),
      fabricType: z.string(),
      occasion: z.string(),
    }),
  ).min(3, 'Like at least 3 outfits'),
});

export type DesignConfig = z.infer<typeof designConfigSchema>;
export type CreateDesignInput = z.infer<typeof createDesignSchema>;
export type UpdateDesignInput = z.infer<typeof updateDesignSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type QuizAnswers = z.infer<typeof quizAnswersSchema>;
export type InspirationLikes = z.infer<typeof inspirationLikesSchema>;
