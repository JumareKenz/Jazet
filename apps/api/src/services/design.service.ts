import { prisma } from '@jazet/database';
import type { CreateDesignInput, UpdateDesignInput } from '../lib/validators/design.js';

export async function listDesigns(userId: string) {
  return prisma.design.findMany({
    where: { userId },
    include: { garment: { select: { id: true, name: true, slug: true, basePrice: true, imageUrl: true } } },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getDesign(userId: string, designId: string) {
  const design = await prisma.design.findFirst({
    where: { id: designId, userId },
    include: {
      garment: true,
      tryOnRenders: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  });
  if (!design) throw new Error('DESIGN_NOT_FOUND');
  return design;
}

export async function createDesign(userId: string, data: CreateDesignInput) {
  // Verify garment template exists
  const garment = await prisma.garmentTemplate.findUnique({ where: { id: data.garmentId } });
  if (!garment) throw new Error('GARMENT_NOT_FOUND');

  return prisma.design.create({
    data: {
      userId,
      garmentId: data.garmentId,
      name: data.name,
      designSource: data.designSource,
      config: data.config as object,
      aiPromptUsed: data.aiPromptUsed,
      chatHistory: data.chatHistory ? (data.chatHistory as object) : undefined,
    },
    include: { garment: { select: { id: true, name: true, slug: true, basePrice: true, imageUrl: true } } },
  });
}

export async function updateDesign(userId: string, designId: string, data: UpdateDesignInput) {
  const existing = await prisma.design.findFirst({ where: { id: designId, userId } });
  if (!existing) throw new Error('DESIGN_NOT_FOUND');

  const updatedConfig = data.config
    ? { ...(existing.config as object), ...data.config }
    : undefined;

  return prisma.design.update({
    where: { id: designId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(updatedConfig !== undefined && { config: updatedConfig }),
      ...(data.chatHistory !== undefined && { chatHistory: data.chatHistory as object }),
    },
    include: { garment: { select: { id: true, name: true, slug: true, basePrice: true, imageUrl: true } } },
  });
}

export async function deleteDesign(userId: string, designId: string) {
  const existing = await prisma.design.findFirst({ where: { id: designId, userId } });
  if (!existing) throw new Error('DESIGN_NOT_FOUND');
  await prisma.design.delete({ where: { id: designId } });
}

export async function listGarmentTemplates() {
  return prisma.garmentTemplate.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true, description: true, basePrice: true, imageUrl: true, options: true },
  });
}

export async function listFabrics() {
  return prisma.fabric.findMany({
    where: { inStock: true },
    include: { colors: true },
    orderBy: { name: 'asc' },
  });
}
