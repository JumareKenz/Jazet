import { z } from 'zod';

export const deliveryAddressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().regex(/^\+234\d{10}$/, 'Enter a valid Nigerian phone number (+234...)'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  landmark: z.string().optional(),
});

export const createOrderSchema = z.object({
  designId: z.string().cuid(),
  deliveryAddress: deliveryAddressSchema,
  specialInstructions: z.string().max(1000).optional(),
  expressDelivery: z.boolean().default(false),
});

export const verifyPaymentSchema = z.object({
  reference: z.string().min(1),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type DeliveryAddress = z.infer<typeof deliveryAddressSchema>;
