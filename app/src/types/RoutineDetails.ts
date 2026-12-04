import type { Routine } from '../models/Routine';
import type { RoutineDay } from '../models/RoutineDay';
import type { RoutineExercise } from '../models/RoutineExercise';
import type { WeeklySchedule } from '../models/WeeklySchedule';

export interface RoutineDetails {
  routine: Routine;
  days: RoutineDay[];
  exercises: RoutineExercise[];
  weeklySchedule: WeeklySchedule[];
}