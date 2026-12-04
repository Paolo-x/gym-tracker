import { db } from '../database/db';

import type { Workout } from '../models/Workout';

export async function getWorkoutsBetweenDates(
  profileId: string,
  startDate: string,
  endDate: string
): Promise<Workout[]> {

  const workouts = await db.workouts
    .where('[profileId+date]')
    .between(
      [profileId, startDate],
      [profileId, endDate],
      true,
      true
    )
    .toArray();

  return workouts.sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}