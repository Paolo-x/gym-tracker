import * as historyRepository
  from '../repositories/historyRepository';

import { getLocalDate } from '../utils/dateUtils';

import type { Workout } from '../models/Workout';

export async function getMonthlyWorkouts(
  profileId: string,
  year: number,
  month: number
): Promise<Workout[]> {

  if (
    !Number.isInteger(year) ||
    year < 1000 ||
    year > 9999
  ) {
    throw new Error('El año no es válido.');
  }

  if (
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    throw new Error('El mes no es válido.');
  }

  const firstDay = new Date(
    year,
    month - 1,
    1,
    12
  );

  const lastDay = new Date(
    year,
    month,
    0,
    12
  );

  return await historyRepository.getWorkoutsBetweenDates(
    profileId,
    getLocalDate(firstDay),
    getLocalDate(lastDay)
  );
}