import { db } from '../database/db';

import type { Workout } from '../models/Workout';
import type { WorkoutSet } from '../models/WorkoutSet';
import type { WorkoutDetails } from '../types/WorkoutDetails';

async function requireDraft(
  profileId: string,
  workoutId: string
): Promise<Workout> {

  const workout = await db.workouts.get(workoutId);

  if (!workout || workout.profileId !== profileId) {
    throw new Error('El entrenamiento no existe.');
  }

  if (workout.status !== 'DRAFT') {
    throw new Error('El entrenamiento ya está finalizado.');
  }

  return workout;
}

async function readDetails(
  workout: Workout
): Promise<WorkoutDetails> {

  const sets = await db.workoutSets
    .where('workoutId')
    .equals(workout.id)
    .toArray();

  sets.sort((a, b) =>
    a.exercisePosition - b.exercisePosition ||
    a.setNumber - b.setNumber
  );

  return { workout, sets };
}

export async function addDraftSet(
  profileId: string,
  workoutId: string,
  exerciseId: string
): Promise<WorkoutDetails> {

  return await db.transaction(
    'rw',
    [db.workouts, db.workoutSets],
    async () => {

      const workout = await requireDraft(
        profileId,
        workoutId
      );

      const sets = await db.workoutSets
        .where('workoutId')
        .equals(workoutId)
        .filter(set => set.exerciseId === exerciseId)
        .sortBy('setNumber');

      const lastSet = sets[sets.length - 1];

      if (!lastSet) {
        throw new Error('El ejercicio no existe.');
      }

      const newSet: WorkoutSet = {
        ...lastSet,

        id: crypto.randomUUID(),
        setNumber: lastSet.setNumber + 1,

        weightKg:
          lastSet.exerciseLoadType === 'BODYWEIGHT'
            ? 0
            : null,

        reps: null,
        rir: null,
        pause: false,
        completed: false,
      };

      await db.workoutSets.add(newSet);

      const updatedWorkout: Workout = {
        ...workout,
        updatedAt: new Date().toISOString(),
      };

      await db.workouts.put(updatedWorkout);

      return await readDetails(updatedWorkout);
    }
  );
}

export async function removeDraftSet(
  profileId: string,
  workoutId: string,
  setId: string
): Promise<WorkoutDetails> {

  return await db.transaction(
    'rw',
    [db.workouts, db.workoutSets],
    async () => {

      const workout = await requireDraft(
        profileId,
        workoutId
      );

      const selectedSet = await db.workoutSets.get(setId);

      if (
        !selectedSet ||
        selectedSet.workoutId !== workoutId
      ) {
        throw new Error('La serie no existe.');
      }

      const exerciseSets = await db.workoutSets
        .where('workoutId')
        .equals(workoutId)
        .filter(
          set => set.exerciseId === selectedSet.exerciseId
        )
        .sortBy('setNumber');

      if (exerciseSets.length <= 1) {
        throw new Error(
          'El ejercicio debe conservar al menos una serie.'
        );
      }

      await db.workoutSets.delete(setId);

      const remainingSets = exerciseSets.filter(
        set => set.id !== setId
      );

      for (const [index, set] of remainingSets.entries()) {

        await db.workoutSets.update(set.id, {
          setNumber: index + 1,
        });
      }

      const updatedWorkout: Workout = {
        ...workout,
        updatedAt: new Date().toISOString(),
      };

      await db.workouts.put(updatedWorkout);

      return await readDetails(updatedWorkout);
    }
  );
}