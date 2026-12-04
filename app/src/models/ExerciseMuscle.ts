export type MuscleRole = 'PRIMARY' | 'SECONDARY';

export interface ExerciseMuscle {
  id: string;
  exerciseId: string;
  muscleGroupId: string;
  role: MuscleRole;
}