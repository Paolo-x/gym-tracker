import { db } from '../database/db';

import type { PersonalRecord } from '../models/PersonalRecord';

import type {
  PersonalRecordDetails,
  PersonalRecordHistory,
} from '../models/PersonalRecordHistory';

export type RecordSaveMode =
  | 'CREATE'
  | 'UPDATE'
  | 'EDIT';

async function readHistory(
  recordId: string
): Promise<PersonalRecordHistory[]> {

  return await db.personalRecordHistory
    .where('personalRecordId')
    .equals(recordId)
    .sortBy('sequence');
}

export async function getPersonalRecords(
  profileId: string
): Promise<PersonalRecordDetails[]> {

  return await db.transaction(
    'r',
    [
      db.personalRecords,
      db.personalRecordHistory,
    ],
    async () => {

      const records = await db.personalRecords
        .where('profileId')
        .equals(profileId)
        .toArray();

      const history = await db.personalRecordHistory
        .where('profileId')
        .equals(profileId)
        .toArray();

      return records.map(record => ({
        record,

        history: history
          .filter(
            item => item.personalRecordId === record.id
          )
          .sort(
            (a, b) => a.sequence - b.sequence
          ),
      }));
    }
  );
}

export async function savePersonalRecord(
  record: PersonalRecord,
  mode: RecordSaveMode
): Promise<PersonalRecordDetails> {

  return await db.transaction(
    'rw',
    [
      db.profiles,
      db.personalRecords,
      db.personalRecordHistory,
    ],
    async () => {

      const profile = await db.profiles.get(
        record.profileId
      );

      if (!profile) {
        throw new Error('El perfil no existe.');
      }

      const existing = await db.personalRecords
        .where('[profileId+recordKey]')
        .equals([
          record.profileId,
          record.recordKey,
        ])
        .first();

      if (mode === 'CREATE') {

        if (existing) {
          throw new Error(
            'Ya tienes un RM registrado para este ejercicio.'
          );
        }

        const firstHistory: PersonalRecordHistory = {
          id: crypto.randomUUID(),

          personalRecordId: record.id,
          profileId: record.profileId,

          sequence: 1,

          weightKg: record.weightKg,
          date: record.date,

          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        };

        await db.personalRecords.add(record);

        await db.personalRecordHistory.add(
          firstHistory
        );

        return {
          record,
          history: [firstHistory],
        };
      }

      if (!existing) {
        throw new Error(
          'La marca personal no existe.'
        );
      }

      const history = await readHistory(
        existing.id
      );

      const latest = history[history.length - 1];

      if (!latest) {
        throw new Error(
          'No se encontró el historial de esta marca.'
        );
      }

      const previous =
        history[history.length - 2];

      const updatedRecord: PersonalRecord = {
        ...existing,

        weightKg: record.weightKg,
        date: record.date,

        updatedAt: record.updatedAt,
      };

      if (mode === 'UPDATE') {

        const highestWeight = Math.max(
          existing.weightKg,
          ...history.map(item => item.weightKg)
        );

        if (record.weightKg <= highestWeight) {
          throw new Error(
            `El nuevo RM debe superar los ${highestWeight} kg.`
          );
        }

        if (record.date < latest.date) {
          throw new Error(
            'La fecha del nuevo récord no puede ser anterior a la última marca.'
          );
        }

        const newHistory: PersonalRecordHistory = {
          id: crypto.randomUUID(),

          personalRecordId: existing.id,
          profileId: existing.profileId,

          sequence: latest.sequence + 1,

          weightKg: record.weightKg,
          date: record.date,

          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        };

        await db.personalRecordHistory.add(
          newHistory
        );

      } else {

        if (
          previous &&
          record.date < previous.date
        ) {
          throw new Error(
            'La fecha corregida no puede ser anterior al récord previo.'
          );
        }

        await db.personalRecordHistory.put({
          ...latest,

          weightKg: record.weightKg,
          date: record.date,

          updatedAt: record.updatedAt,
        });
      }

      await db.personalRecords.put(
        updatedRecord
      );

      return {
        record: updatedRecord,
        history: await readHistory(existing.id),
      };
    }
  );
}

export async function deletePersonalRecord(
  profileId: string,
  recordId: string
): Promise<void> {

  await db.transaction(
    'rw',
    [
      db.personalRecords,
      db.personalRecordHistory,
    ],
    async () => {

      const record = await db.personalRecords.get(
        recordId
      );

      if (!record || record.profileId !== profileId) {
        throw new Error(
          'La marca personal no existe.'
        );
      }

      await db.personalRecordHistory
        .where('personalRecordId')
        .equals(recordId)
        .delete();

      await db.personalRecords.delete(recordId);
    }
  );
}