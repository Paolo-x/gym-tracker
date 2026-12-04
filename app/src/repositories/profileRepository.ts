import { db } from '../database/db';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

export async function getProfile(): Promise<Profile | undefined> {
  return await db.profiles.toCollection().first();
}

export async function insertProfile(
  profile: Profile,
  initialWeight: BodyWeightHistory
): Promise<void> {
  await db.transaction(
    'rw',
    db.profiles,
    db.bodyWeightHistory,
    async () => {
      const count = await db.profiles.count();

      if (count > 0) {
        throw new Error('Ya existe un perfil registrado.');
      }

      await db.profiles.add(profile);
      await db.bodyWeightHistory.add(initialWeight);
    }
  );
}