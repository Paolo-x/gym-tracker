import { db } from '../database/db';

import type { Routine } from '../models/Routine';
import type { RoutineDetails } from '../types/RoutineDetails';

export async function getRoutines(
  profileId: string
): Promise<Routine[]> {

  return await db.routines
    .where('profileId')
    .equals(profileId)
    .filter(routine => routine.archivedAt === null)
    .sortBy('name');
}

export async function getRoutineDetails(
  profileId: string,
  routineId: string
): Promise<RoutineDetails> {

  return await db.transaction(
    'r',
    [
      db.routines,
      db.routineDays,
      db.routineExercises,
      db.weeklySchedules,
    ],
    async () => {

      const routine = await db.routines.get(routineId);

      if (
        !routine ||
        routine.profileId !== profileId ||
        routine.archivedAt !== null
      ) {
        throw new Error('La rutina no existe.');
      }

      const days = await db.routineDays
        .where('routineId')
        .equals(routineId)
        .sortBy('position');

      const dayIds = days.map(day => day.id);

      const exercises = await db.routineExercises
        .where('routineDayId')
        .anyOf(dayIds)
        .sortBy('position');

      const weeklySchedule = await db.weeklySchedules
        .where('routineId')
        .equals(routineId)
        .sortBy('weekday');

      return {
        routine,
        days,
        exercises,
        weeklySchedule,
      };
    }
  );
}

export async function saveRoutine(
  details: RoutineDetails,
  isEditing: boolean
): Promise<Routine> {

  return await db.transaction(
    'rw',
    [
      db.profiles,
      db.routines,
      db.routineDays,
      db.routineExercises,
      db.weeklySchedules,
      db.exercises,
    ],
    async () => {

      const {
        routine,
        days,
        exercises,
        weeklySchedule,
      } = details;

      const profile = await db.profiles.get(
        routine.profileId
      );

      if (!profile) {
        throw new Error('El perfil no existe.');
      }

      const existingRoutine = await db.routines.get(
        routine.id
      );

      if (isEditing) {
        if (
          !existingRoutine ||
          existingRoutine.profileId !== profile.id ||
          existingRoutine.archivedAt !== null
        ) {
          throw new Error('No se puede editar esta rutina.');
        }
      } else if (existingRoutine) {
        throw new Error('La rutina ya existe.');
      }

      const duplicate = await db.routines
        .where('name')
        .equalsIgnoreCase(routine.name)
        .filter(item =>
          item.profileId === profile.id &&
          item.archivedAt === null &&
          item.id !== routine.id
        )
        .first();

      if (duplicate) {
        throw new Error('Ya existe una rutina con ese nombre.');
      }

      const exerciseIds = [
        ...new Set(
          exercises.map(item => item.exerciseId)
        ),
      ];

      const storedExercises = await db.exercises.bulkGet(
        exerciseIds
      );

      if (
        storedExercises.some(
          exercise =>
            !exercise || exercise.archivedAt !== null
        )
      ) {
        throw new Error('Uno de los ejercicios no está disponible.');
      }

      const storedDays = await db.routineDays.bulkGet(
        days.map(day => day.id)
      );

      if (
        storedDays.some(
          day => day && day.routineId !== routine.id
        )
      ) {
        throw new Error('Un día pertenece a otra rutina.');
      }

      const savedRoutine: Routine = {
        ...routine,
        createdAt:
          existingRoutine?.createdAt ?? routine.createdAt,
      };

      const previousDays = await db.routineDays
        .where('routineId')
        .equals(routine.id)
        .toArray();

      const previousDayIds = previousDays.map(
        day => day.id
      );

      if (previousDayIds.length > 0) {

        await db.routineExercises
          .where('routineDayId')
          .anyOf(previousDayIds)
          .delete();
      }

      await db.weeklySchedules
        .where('routineId')
        .equals(routine.id)
        .delete();

      const currentDayIds = new Set(
        days.map(day => day.id)
      );

      const removedDayIds = previousDayIds.filter(
        id => !currentDayIds.has(id)
      );

      if (removedDayIds.length > 0) {
        await db.routineDays.bulkDelete(removedDayIds);
      }

      await db.routines.put(savedRoutine);

      await db.routineDays.bulkPut(days);

      await db.routineExercises.bulkAdd(exercises);

      await db.weeklySchedules.bulkAdd(weeklySchedule);

      await db.profiles.update(profile.id, {
        activeRoutineId: routine.id,
        updatedAt: routine.updatedAt,
      });

      return savedRoutine;
    }
  );
}

export async function archiveRoutine(
  profileId: string,
  routineId: string
): Promise<void> {

  await db.transaction(
    'rw',
    [db.profiles, db.routines],
    async () => {

      const profile = await db.profiles.get(profileId);

      const routine = await db.routines.get(routineId);

      if (
        !profile ||
        !routine ||
        routine.profileId !== profileId ||
        routine.archivedAt !== null
      ) {
        throw new Error('La rutina no existe.');
      }

      const timestamp = new Date().toISOString();

      await db.routines.update(routineId, {
        archivedAt: timestamp,
        updatedAt: timestamp,
      });

      if (profile.activeRoutineId === routineId) {

        await db.profiles.update(profileId, {
          activeRoutineId: null,
          updatedAt: timestamp,
        });
      }
    }
  );
}