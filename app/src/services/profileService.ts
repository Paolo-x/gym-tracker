import { liveQuery } from 'dexie';

import * as profileRepository
  from '../repositories/profileRepository';

import { getLocalDate } from '../utils/dateUtils';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

export interface ProfileInput {
  name: string;
  bodyWeightKg: number;
  heightCm: number;
}

function validateProfileInput(
  input: ProfileInput
): ProfileInput {

  const name = input.name.trim();

  if (name.length === 0) {
    throw new Error('El nombre es obligatorio.');
  }

  if (
    !Number.isFinite(input.bodyWeightKg) ||
    input.bodyWeightKg <= 0
  ) {
    throw new Error(
      'El peso debe ser un número mayor que cero.'
    );
  }

  if (
    !Number.isFinite(input.heightCm) ||
    input.heightCm <= 0
  ) {
    throw new Error(
      'La estatura debe ser un número mayor que cero.'
    );
  }

  return {
    name,
    bodyWeightKg: input.bodyWeightKg,
    heightCm: input.heightCm,
  };
}

export async function getProfile(): Promise<Profile | undefined> {
  return await profileRepository.getProfile();
}

export async function createProfile(
  input: ProfileInput
): Promise<Profile> {

  const validated = validateProfileInput(input);

  const now = new Date();
  const timestamp = now.toISOString();

  const profile: Profile = {
    id: crypto.randomUUID(),

    ...validated,

    activeRoutineId: null,

    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const initialWeight: BodyWeightHistory = {
    id: crypto.randomUUID(),

    profileId: profile.id,
    weightKg: profile.bodyWeightKg,

    date: getLocalDate(now),
    recordedAt: timestamp,
  };

  await profileRepository.insertProfile(
    profile,
    initialWeight
  );

  return profile;
}

export async function updateProfile(
  profileId: string,
  input: ProfileInput
): Promise<Profile> {

  const validated = validateProfileInput(input);

  return await profileRepository.updateProfile(
    profileId,
    validated,
    getLocalDate()
  );
}

export function observeBodyWeightHistory(
  profileId: string
) {

  return liveQuery(() =>
    profileRepository.getBodyWeightHistory(profileId)
  );
}