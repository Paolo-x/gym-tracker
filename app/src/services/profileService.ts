import * as profileRepository from '../repositories/profileRepository';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

interface CreateProfileInput {
  name: string;
  bodyWeightKg: number;
  heightCm: number;
}

export async function getProfile(): Promise<Profile | undefined> {
  return await profileRepository.getProfile();
}

export async function createProfile(
  input: CreateProfileInput
): Promise<Profile> {

  const name = input.name.trim();

  if (name.length === 0) {
    throw new Error('El nombre es obligatorio.');
  }

  if (!Number.isFinite(input.bodyWeightKg) || input.bodyWeightKg <= 0) {
    throw new Error('El peso debe ser un número mayor que cero.');
  }

  if (!Number.isFinite(input.heightCm) || input.heightCm <= 0) {
    throw new Error('La estatura debe ser un número mayor que cero.');
  }

  const now = new Date();
  const timestamp = now.toISOString();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  const localDate = `${year}-${month}-${day}`;

  const profile: Profile = {
    id: crypto.randomUUID(),
    name,
    bodyWeightKg: input.bodyWeightKg,
    heightCm: input.heightCm,
    activeRoutineId: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const initialWeight: BodyWeightHistory = {
    id: crypto.randomUUID(),
    profileId: profile.id,
    weightKg: profile.bodyWeightKg,
    date: localDate,
    recordedAt: timestamp,
  };

  await profileRepository.insertProfile(profile, initialWeight);

  return profile;
}