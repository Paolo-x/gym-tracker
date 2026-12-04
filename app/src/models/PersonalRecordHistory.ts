import type { PersonalRecord } from './PersonalRecord';

export interface PersonalRecordHistory {
  id: string;
  personalRecordId: string;
  profileId: string;

  sequence: number;

  weightKg: number;
  date: string;

  createdAt: string;
  updatedAt: string;
}

export interface PersonalRecordDetails {
  record: PersonalRecord;
  history: PersonalRecordHistory[];
}