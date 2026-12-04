import { getRoutineDetails } from './routineService';

import {
  getWeekday,
  getLocalDate,
  addDays,
} from '../utils/dateUtils';

import type { Profile } from '../models/Profile';
import type { Weekday } from '../models/WeeklySchedule';
import type { RoutineDetails } from '../types/RoutineDetails';

export interface ScheduledTraining {
  routineId: string;
  routineName: string;
  routineDayId: string;
  dayName: string;
  date: string;
  weekday: Weekday;
  exerciseCount: number;
}

export interface ScheduledWeekDay {
  date: string;
  weekday: Weekday;
  training: ScheduledTraining | null;
}

export interface TrainingPlan {
  date: string;
  hasActiveRoutine: boolean;
  today: ScheduledTraining | null;
  next: ScheduledTraining | null;
  week: ScheduledWeekDay[];
}

function findScheduledTraining(
  details: RoutineDetails,
  date: Date
): ScheduledTraining | null {

  const weekday = getWeekday(date);

  const schedule = details.weeklySchedule.find(
    item => item.weekday === weekday
  );

  if (!schedule?.routineDayId) {
    return null;
  }

  const routineDay = details.days.find(
    day => day.id === schedule.routineDayId
  );

  if (!routineDay) {
    return null;
  }

  const exerciseCount = details.exercises.filter(
    exercise => exercise.routineDayId === routineDay.id
  ).length;

  return {
    routineId: details.routine.id,
    routineName: details.routine.name,
    routineDayId: routineDay.id,
    dayName: routineDay.name,
    date: getLocalDate(date),
    weekday,
    exerciseCount,
  };
}

export async function getTrainingPlan(
  profile: Profile,
  date: Date = new Date()
): Promise<TrainingPlan> {

  if (!profile.activeRoutineId) {
    return {
      date: getLocalDate(date),
      hasActiveRoutine: false,
      today: null,
      next: null,
      week: [],
    };
  }

  const details = await getRoutineDetails(
    profile.id,
    profile.activeRoutineId
  );

  const today = findScheduledTraining(details, date);

  let next: ScheduledTraining | null = null;

  for (let offset = 1; offset <= 7; offset++) {

    const futureDate = addDays(date, offset);

    const training = findScheduledTraining(
      details,
      futureDate
    );

    if (training) {
      next = training;
      break;
    }
  }

  const monday = addDays(
    date,
    1 - getWeekday(date)
  );

  const week: ScheduledWeekDay[] = Array.from(
    { length: 7 },
    (_, index) => {

      const currentDate = addDays(monday, index);

      return {
        date: getLocalDate(currentDate),
        weekday: getWeekday(currentDate),
        training: findScheduledTraining(
          details,
          currentDate
        ),
      };
    }
  );

  return {
    date: getLocalDate(date),
    hasActiveRoutine: true,
    today,
    next,
    week,
  };
}