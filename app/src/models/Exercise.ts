export type LoadType = 'EXTERNAL' | 'BODYWEIGHT' | 'WEIGHTED';

export type RmKind =
  | 'BENCH_PRESS'
  | 'SQUAT'
  | 'DIPS'
  | 'PULL_UP';

export interface Exercise {
  id: string;
  name: string;
  loadType: LoadType;
  rmKind: RmKind | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}