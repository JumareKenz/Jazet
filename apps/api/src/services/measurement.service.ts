import { prisma } from '@jazet/database';
import type { SaveMeasurementInput, UpdateMeasurementInput, FamilyProfileInput } from '../lib/validators/measurement.js';

export async function getMeasurementPassport(userId: string) {
  const passport = await prisma.measurementPassport.findUnique({
    where: { userId },
  });
  const familyProfiles = await prisma.familyProfile.findMany({ where: { userId } });
  if (!passport) return null;
  return { ...passport, familyProfiles };
}

export async function saveMeasurementPassport(userId: string, data: SaveMeasurementInput) {
  return prisma.measurementPassport.upsert({
    where: { userId },
    create: {
      userId,
      captureMethod: data.captureMethod,
      chest: data.chest,
      waist: data.waist,
      hips: data.hips,
      shoulderWidth: data.shoulderWidth,
      sleeveLength: data.sleeveLength,
      garmentLength: data.garmentLength,
      neck: data.neck,
      armHole: data.armHole,
      wrist: data.wrist,
      thigh: data.thigh,
      height: data.height,
      weight: data.weight,
      photoUrl: data.photoUrl,
    },
    update: {
      captureMethod: data.captureMethod,
      chest: data.chest,
      waist: data.waist,
      hips: data.hips,
      shoulderWidth: data.shoulderWidth,
      sleeveLength: data.sleeveLength,
      garmentLength: data.garmentLength,
      neck: data.neck,
      armHole: data.armHole,
      wrist: data.wrist,
      thigh: data.thigh,
      height: data.height,
      weight: data.weight,
      photoUrl: data.photoUrl,
    },
    include: { familyProfiles: true },
  });
}

export async function updateMeasurementPassport(userId: string, data: UpdateMeasurementInput) {
  const existing = await prisma.measurementPassport.findUnique({ where: { userId } });
  if (!existing) throw new Error('NO_PASSPORT');

  return prisma.measurementPassport.update({
    where: { userId },
    data: {
      ...(data.captureMethod !== undefined && { captureMethod: data.captureMethod }),
      ...(data.chest !== undefined && { chest: data.chest }),
      ...(data.waist !== undefined && { waist: data.waist }),
      ...(data.hips !== undefined && { hips: data.hips }),
      ...(data.shoulderWidth !== undefined && { shoulderWidth: data.shoulderWidth }),
      ...(data.sleeveLength !== undefined && { sleeveLength: data.sleeveLength }),
      ...(data.garmentLength !== undefined && { garmentLength: data.garmentLength }),
      ...(data.neck !== undefined && { neck: data.neck }),
      ...(data.armHole !== undefined && { armHole: data.armHole }),
      ...(data.wrist !== undefined && { wrist: data.wrist }),
      ...(data.thigh !== undefined && { thigh: data.thigh }),
      ...(data.height !== undefined && { height: data.height }),
      ...(data.weight !== undefined && { weight: data.weight }),
      ...(data.photoUrl !== undefined && { photoUrl: data.photoUrl }),
    },
    include: { familyProfiles: true },
  });
}

export async function upsertFamilyProfile(userId: string, data: FamilyProfileInput) {
  if (data.id) {
    // Update existing — verify it belongs to this user
    const existing = await prisma.familyProfile.findFirst({
      where: { id: data.id, userId },
    });
    if (!existing) throw new Error('PROFILE_NOT_FOUND');

    return prisma.familyProfile.update({
      where: { id: data.id },
      data: {
        name: data.name,
        relation: data.relation,
        captureMethod: data.captureMethod,
        chest: data.chest,
        waist: data.waist,
        hips: data.hips,
        shoulderWidth: data.shoulderWidth,
        sleeveLength: data.sleeveLength,
        garmentLength: data.garmentLength,
        neck: data.neck,
        armHole: data.armHole,
        wrist: data.wrist,
        thigh: data.thigh,
        height: data.height,
        weight: data.weight,
      },
    });
  }

  return prisma.familyProfile.create({
    data: {
      userId,
      name: data.name,
      relation: data.relation,
      captureMethod: data.captureMethod,
      chest: data.chest,
      waist: data.waist,
      hips: data.hips,
      shoulderWidth: data.shoulderWidth,
      sleeveLength: data.sleeveLength,
      garmentLength: data.garmentLength,
      neck: data.neck,
      armHole: data.armHole,
      wrist: data.wrist,
      thigh: data.thigh,
      height: data.height,
      weight: data.weight,
    },
  });
}

export async function deleteFamilyProfile(userId: string, profileId: string) {
  const profile = await prisma.familyProfile.findFirst({
    where: { id: profileId, userId },
  });
  if (!profile) throw new Error('PROFILE_NOT_FOUND');

  await prisma.familyProfile.delete({ where: { id: profileId } });
}
