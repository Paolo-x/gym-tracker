export type WorkoutStatus = 'DRAFT' | 'COMPLETED';

export interface Workout {
  id: string;
  profileId: string;

  routineId: string;
  routineDayId: string;

  routineName: string;
  dayName: string;

  date: string;
  bodyWeightKg: number;

  status: WorkoutStatus;

  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}