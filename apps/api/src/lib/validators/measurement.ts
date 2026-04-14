import { z } from 'zod';

const measurementValue = z.number().positive('Must be a positive number').max(500);

export const saveMeasurementSchema = z.object({
  captureMethod: z.enum(['LIVE_SCAN', 'PHOTO', 'MANUAL']),
  chest: measurementValue,
  waist: measurementValue,
  hips: measurementValue,
  shoulderWidth: measurementValue,
  sleeveLength: measurementValue,
  garmentLength: measurementValue,
  neck: measurementValue,
  armHole: measurementValue,
  wrist: measurementValue,
  thigh: measurementValue,
  height: measurementValue,
  weight: z.number().positive().max(500).optional(),
  photoUrl: z.string().url().optional(),
});

export const updateMeasurementSchema = saveMeasurementSchema.partial().extend({
  captureMethod: z.enum(['LIVE_SCAN', 'PHOTO', 'MANUAL']).optional(),
});

export const familyProfileSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Name is required').max(64),
  relation: z.string().min(1, 'Relation is required').max(64),
  captureMethod: z.enum(['LIVE_SCAN', 'PHOTO', 'MANUAL']).default('MANUAL'),
  chest: measurementValue.optional(),
  waist: measurementValue.optional(),
  hips: measurementValue.optional(),
  shoulderWidth: measurementValue.optional(),
  sleeveLength: measurementValue.optional(),
  garmentLength: measurementValue.optional(),
  neck: measurementValue.optional(),
  armHole: measurementValue.optional(),
  wrist: measurementValue.optional(),
  thigh: measurementValue.optional(),
  height: measurementValue.optional(),
  weight: z.number().positive().max(500).optional(),
});

export type SaveMeasurementInput = z.infer<typeof saveMeasurementSchema>;
export type UpdateMeasurementInput = z.infer<typeof updateMeasurementSchema>;
export type FamilyProfileInput = z.infer<typeof familyProfileSchema>;
