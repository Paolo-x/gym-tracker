export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface WeeklySchedule {
  id: string;
  routineId: string;
  weekday: Weekday;
  routineDayId: string | null;
}