import type { Workout } from '../models/Workout';
import type { WorkoutSet } from '../models/WorkoutSet';

export interface WorkoutDetails {
  workout: Workout;
  sets: WorkoutSet[];
}

export type DraftSetValues = Pick<
  WorkoutSet,
  'weightKg' | 'reps' | 'rir' | 'pause' | 'completed'
>;