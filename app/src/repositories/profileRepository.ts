import { db } from '../database/db';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

interface ProfileChanges {
  name: string;
  bodyWeightKg: number;
  heightCm: number;
}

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

export async function updateProfile(
  profileId: string,
  changes: ProfileChanges,
  date: string
): Promise<Profile> {

  return await db.transaction(
    'rw',
    db.profiles,
    db.bodyWeightHistory,
    async () => {

      const existing = await db.profiles.get(profileId);

      if (!existing) {
        throw new Error('El perfil no existe.');
      }

      const timestamp = new Date().toISOString();

      const updatedProfile: Profile = {
        ...existing,

        name: changes.name,
        bodyWeightKg: changes.bodyWeightKg,
        heightCm: changes.heightCm,

        updatedAt: timestamp,
      };

      if (existing.bodyWeightKg !== changes.bodyWeightKg) {

        const dailyRecords = await db.bodyWeightHistory
          .where('profileId')
          .equals(profileId)
          .filter(item => item.date === date)
          .sortBy('recordedAt');

        const todayRecord =
          dailyRecords[dailyRecords.length - 1];

        const weightRecord: BodyWeightHistory = {
          id: todayRecord?.id ?? crypto.randomUUID(),

          profileId,
          weightKg: changes.bodyWeightKg,
          date,
          recordedAt: timestamp,
        };

        await db.bodyWeightHistory.put(weightRecord);

        // Conserva un único registro de peso por día.

        const duplicateIds = dailyRecords
          .filter(item => item.id !== weightRecord.id)
          .map(item => item.id);

        if (duplicateIds.length > 0) {
          await db.bodyWeightHistory.bulkDelete(duplicateIds);
        }
      }

      await db.profiles.put(updatedProfile);

      return updatedProfile;
    }
  );
}

export async function getBodyWeightHistory(
  profileId: string
): Promise<BodyWeightHistory[]> {

  const history = await db.bodyWeightHistory
    .where('profileId')
    .equals(profileId)
    .toArray();

  return history.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.recordedAt.localeCompare(b.recordedAt)
  );
}