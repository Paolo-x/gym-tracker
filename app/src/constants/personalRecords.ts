export type PersonalRecordKey =
  | 'BENCH_PRESS'
  | 'SQUAT'
  | 'DEADLIFT'
  | 'DIPS'
  | 'PULL_UP';

interface DefaultPersonalRecord {
  key: PersonalRecordKey;
  name: string;
  weighted: boolean;
}

export const defaultPersonalRecords: DefaultPersonalRecord[] = [
  {
    key: 'BENCH_PRESS',
    name: 'Press banca',
    weighted: false,
  },
  {
    key: 'SQUAT',
    name: 'Sentadilla',
    weighted: false,
  },
  {
    key: 'DEADLIFT',
    name: 'Peso muerto',
    weighted: false,
  },
  {
    key: 'DIPS',
    name: 'Fondos lastrados',
    weighted: true,
  },
  {
    key: 'PULL_UP',
    name: 'Dominadas lastradas',
    weighted: true,
  },
];