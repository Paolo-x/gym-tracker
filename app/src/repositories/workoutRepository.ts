import { db } from '../database/db';

import type { Workout } from '../models/Workout';
import type { WorkoutSet } from '../models/WorkoutSet';

import type {
  WorkoutDetails,
  DraftSetValues,
} from '../types/WorkoutDetails';

async function readWorkoutDetails(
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

  return {
    workout,
    sets,
  };
}

export async function getWorkoutByDate(
  profileId: string,
  date: string
): Promise<WorkoutDetails | undefined> {

  return await db.transaction(
    'r',
    [db.workouts, db.workoutSets],
    async () => {

      const workout = await db.workouts
        .where('[profileId+date]')
        .equals([profileId, date])
        .first();

      if (!workout) {
        return undefined;
      }

      return await readWorkoutDetails(workout);
    }
  );
}

export async function getWorkoutDetails(
  profileId: string,
  workoutId: string
): Promise<WorkoutDetails> {

  return await db.transaction(
    'r',
    [db.workouts, db.workoutSets],
    async () => {

      const workout = await db.workouts.get(workoutId);

      if (!workout || workout.profileId !== profileId) {
        throw new Error('El entrenamiento no existe.');
      }

      return await readWorkoutDetails(workout);
    }
  );
}

export async function insertWorkout(
  workout: Workout,
  sets: WorkoutSet[]
): Promise<WorkoutDetails> {

  return await db.transaction(
    'rw',
    [
      db.profiles,
      db.routines,
      db.routineDays,
      db.workouts,
      db.workoutSets,
    ],
    async () => {

      const existing = await db.workouts
        .where('[profileId+date]')
        .equals([workout.profileId, workout.date])
        .first();

      if (existing) {
        return await readWorkoutDetails(existing);
      }

      const profile = await db.profiles.get(
        workout.profileId
      );

      if (!profile) {
        throw new Error('El perfil no existe.');
      }

      const routine = await db.routines.get(
        workout.routineId
      );

      if (
        !routine ||
        routine.profileId !== profile.id ||
        routine.archivedAt !== null ||
        profile.activeRoutineId !== routine.id
      ) {
        throw new Error('La rutina activa no está disponible.');
      }

      const day = await db.routineDays.get(
        workout.routineDayId
      );

      if (!day || day.routineId !== routine.id) {
        throw new Error('El día de entrenamiento no existe.');
      }

      await db.workouts.add(workout);

      await db.workoutSets.bulkAdd(sets);

      return {
        workout,
        sets,
      };
    }
  );
}

export async function updateDraftSet(
  profileId: string,
  workoutId: string,
  setId: string,
  values: DraftSetValues
): Promise<WorkoutSet> {

  return await db.transaction(
    'rw',
    [db.workouts, db.workoutSets],
    async () => {

      const workout = await db.workouts.get(workoutId);

      if (!workout || workout.profileId !== profileId) {
        throw new Error('El entrenamiento no existe.');
      }

      if (workout.status !== 'DRAFT') {
        throw new Error('El entrenamiento ya está finalizado.');
      }

      const set = await db.workoutSets.get(setId);

      if (!set || set.workoutId !== workoutId) {
        throw new Error('La serie no existe.');
      }

      if (
        set.exerciseLoadType === 'BODYWEIGHT' &&
        values.weightKg !== 0
      ) {
        throw new Error(
          'Un ejercicio de peso corporal debe registrar 0 kg adicionales.'
        );
      }

      const updatedSet: WorkoutSet = {
        ...set,
        weightKg: values.weightKg,
        reps: values.reps,
        rir: values.rir,
        pause: values.pause,
        completed: values.completed,
      };

      await db.workoutSets.put(updatedSet);

      await db.workouts.update(workoutId, {
        updatedAt: new Date().toISOString(),
      });

      return updatedSet;
    }
  );
}