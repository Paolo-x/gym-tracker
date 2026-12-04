import * as routineRepository from '../repositories/routineRepository';

import { weekdays } from '../constants/weekdays';

import type { Routine } from '../models/Routine';
import type { RoutineDay } from '../models/RoutineDay';
import type { RoutineExercise } from '../models/RoutineExercise';
import type {
  WeeklySchedule,
  Weekday,
} from '../models/WeeklySchedule';

import type { RoutineDetails } from '../types/RoutineDetails';

export interface RoutineDayInput {
  id: string;
  name: string;
  exerciseIds: string[];
}

export interface SaveRoutineInput {
  id?: string;
  profileId: string;
  name: string;
  days: RoutineDayInput[];
  weeklySchedule: Partial<Record<Weekday, string | null>>;
}

export async function getRoutines(
  profileId: string
): Promise<Routine[]> {

  return await routineRepository.getRoutines(profileId);
}

export async function getRoutineDetails(
  profileId: string,
  routineId: string
): Promise<RoutineDetails> {

  return await routineRepository.getRoutineDetails(
    profileId,
    routineId
  );
}

export async function saveRoutine(
  input: SaveRoutineInput
): Promise<Routine> {

  const name = input.name.trim();

  if (!name) {
    throw new Error('El nombre de la rutina es obligatorio.');
  }

  if (input.days.length === 0) {
    throw new Error('Debes agregar al menos un día de entrenamiento.');
  }

  const dayIds = new Set(
    input.days.map(day => day.id)
  );

  if (dayIds.size !== input.days.length) {
    throw new Error('Existen días de entrenamiento duplicados.');
  }

  for (const day of input.days) {

    if (!day.id.trim()) {
      throw new Error('El identificador del día no es válido.');
    }

    if (!day.name.trim()) {
      throw new Error('Todos los días deben tener un nombre.');
    }

    if (day.exerciseIds.length === 0) {
      throw new Error(
        `${day.name} debe tener al menos un ejercicio.`
      );
    }

    if (
      new Set(day.exerciseIds).size !==
      day.exerciseIds.length
    ) {
      throw new Error(
        `Existen ejercicios duplicados en ${day.name}.`
      );
    }
  }

  const timestamp = new Date().toISOString();

  const routineId = input.id ?? crypto.randomUUID();

  const routine: Routine = {
    id: routineId,
    profileId: input.profileId,
    name,
    createdAt: timestamp,
    updatedAt: timestamp,
    archivedAt: null,
  };

  const days: RoutineDay[] = input.days.map(
    (day, index) => ({
      id: day.id,
      routineId,
      name: day.name.trim(),
      position: index + 1,
    })
  );

  const exercises: RoutineExercise[] = input.days.flatMap(
    day =>
      day.exerciseIds.map((exerciseId, index) => ({
        id: crypto.randomUUID(),
        routineDayId: day.id,
        exerciseId,
        position: index + 1,
      }))
  );

  const weeklySchedule: WeeklySchedule[] = weekdays.map(
    weekday => {

      const routineDayId =
        input.weeklySchedule[weekday.value] ?? null;

      if (
        routineDayId !== null &&
        !dayIds.has(routineDayId)
      ) {
        throw new Error(
          `El entrenamiento asignado al ${weekday.label} no existe.`
        );
      }

      return {
        id: crypto.randomUUID(),
        routineId,
        weekday: weekday.value,
        routineDayId,
      };
    }
  );

  return await routineRepository.saveRoutine(
    {
      routine,
      days,
      exercises,
      weeklySchedule,
    },
    input.id !== undefined
  );
}

export async function archiveRoutine(
  profileId: string,
  routineId: string
): Promise<void> {

  await routineRepository.archiveRoutine(
    profileId,
    routineId
  );
}