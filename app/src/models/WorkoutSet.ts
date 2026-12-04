import type { LoadType } from './Exercise';

export interface WorkoutSet {
  id: string;
  workoutId: string;

  exerciseId: string;
  exerciseName: string;
  exerciseLoadType: LoadType;

  exercisePosition: number;
  setNumber: number;

  weightKg: number | null;
  reps: number | null;

  rir: number | null;
  pause: boolean;

  completed: boolean;
}