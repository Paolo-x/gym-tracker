import type { WorkoutSet } from '../models/WorkoutSet';

export interface PreviousExercisePerformance {
  exerciseId: string;
  workoutId: string;
  date: string;
  sets: WorkoutSet[];
}