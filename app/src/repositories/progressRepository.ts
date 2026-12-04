import { db } from '../database/db';

import type {
  ExerciseProgressSample,
} from '../types/ExerciseProgress';

export async function getExerciseProgressSamples(
  profileId: string,
  endDate: string
): Promise<ExerciseProgressSample[]> {

  return await db.transaction(
    'r',
    [
      db.workouts,
      db.workoutSets,
    ],
    async () => {

      const workouts = await db.workouts
        .where('[profileId+status]')
        .equals([profileId, 'COMPLETED'])
        .filter(workout => workout.date <= endDate)
        .toArray();

      if (workouts.length === 0) {
        return [];
      }

      const workoutsById = new Map(
        workouts.map(workout => [
          workout.id,
          workout,
        ])
      );

      const workoutIds = workouts.map(
        workout => workout.id
      );

      const sets = await db.workoutSets
        .where('workoutId')
        .anyOf(workoutIds)
        .toArray();

      const samples: ExerciseProgressSample[] = [];

      for (const set of sets) {

        const workout = workoutsById.get(
          set.workoutId
        );

        if (
          !workout ||
          !set.completed ||
          set.weightKg === null ||
          set.reps === null
        ) {
          continue;
        }

        if (
          !Number.isFinite(set.weightKg) ||
          set.weightKg < 0 ||
          !Number.isInteger(set.reps) ||
          set.reps <= 0
        ) {
          continue;
        }

        samples.push({
          exerciseId: set.exerciseId,

          exerciseName: set.exerciseName,

          loadType: set.exerciseLoadType,

          date: workout.date,

          weightKg: set.weightKg,

          reps: set.reps,
        });
      }

      return samples;
    }
  );
}