import type { LoadType } from '../models/Exercise';

export type ProgressPeriod =
  | '1M'
  | '3M'
  | '6M'
  | '1A';

export interface ExerciseProgressSample {
  exerciseId: string;
  exerciseName: string;
  loadType: LoadType;

  date: string;

  weightKg: number;
  reps: number;
}

export interface ProgressExercise {
  key: string;
  exerciseId: string;
  name: string;
  loadType: LoadType;
}

export interface ProgressPoint {
  date: string;

  weightKg: number | null;
  reps: number | null;
}

export interface ExerciseProgress {
  points: ProgressPoint[];

  first: ExerciseProgressSample | null;
  best: ExerciseProgressSample | null;
  latest: ExerciseProgressSample | null;

  trainingCount: number;
}