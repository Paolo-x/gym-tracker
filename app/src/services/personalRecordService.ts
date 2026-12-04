import * as personalRecordRepository
  from '../repositories/personalRecordRepository';

import type {
  RecordSaveMode,
} from '../repositories/personalRecordRepository';

import { defaultPersonalRecords }
  from '../constants/personalRecords';

import type {
  PersonalRecordKey,
} from '../constants/personalRecords';

import { getLocalDate } from '../utils/dateUtils';

import type { PersonalRecord } from '../models/PersonalRecord';

import type {
  PersonalRecordDetails,
} from '../models/PersonalRecordHistory';

export interface SavePersonalRecordInput {
  profileId: string;
  recordKey: PersonalRecordKey;

  weightKg: number;
  date: string;

  mode: RecordSaveMode;
}

export interface RecordComparison {
  differenceKg: number;
  percentage: number | null;
}

export function calculateRecordComparison(
  previousWeight: number,
  currentWeight: number
): RecordComparison {

  const differenceKg =
    currentWeight - previousWeight;

  const percentage = previousWeight > 0
    ? (differenceKg / previousWeight) * 100
    : null;

  return {
    differenceKg,
    percentage,
  };
}

export async function getPersonalRecords(
  profileId: string
): Promise<PersonalRecordDetails[]> {

  const records = await personalRecordRepository
    .getPersonalRecords(profileId);

  return records.filter(details =>
    defaultPersonalRecords.some(
      item => item.key === details.record.recordKey
    )
  );
}

export async function savePersonalRecord(
  input: SavePersonalRecordInput
): Promise<PersonalRecordDetails> {

  const definition = defaultPersonalRecords.find(
    item => item.key === input.recordKey
  );

  if (!definition) {
    throw new Error(
      'El ejercicio seleccionado no es válido.'
    );
  }

  if (
    input.mode !== 'CREATE' &&
    input.mode !== 'UPDATE' &&
    input.mode !== 'EDIT'
  ) {
    throw new Error(
      'La operación no es válida.'
    );
  }

  if (
    !Number.isFinite(input.weightKg) ||
    input.weightKg < 0 ||
    (!definition.weighted && input.weightKg === 0)
  ) {
    throw new Error(
      'Debes introducir un peso válido.'
    );
  }

  const parsedDate = new Date(
    `${input.date}T12:00:00`
  );

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
    Number.isNaN(parsedDate.getTime()) ||
    getLocalDate(parsedDate) !== input.date ||
    input.date > getLocalDate()
  ) {
    throw new Error(
      'La fecha de la marca no es válida.'
    );
  }

  const timestamp = new Date().toISOString();

  const record: PersonalRecord = {
    id: crypto.randomUUID(),

    profileId: input.profileId,

    recordKey: definition.key,
    exerciseName: definition.name,

    weightKg: input.weightKg,
    date: input.date,

    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return await personalRecordRepository
    .savePersonalRecord(
      record,
      input.mode
    );
}

export async function deletePersonalRecord(
  profileId: string,
  recordId: string
): Promise<void> {

  await personalRecordRepository
    .deletePersonalRecord(
      profileId,
      recordId
    );
}