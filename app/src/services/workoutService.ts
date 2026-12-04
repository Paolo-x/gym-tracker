import * as workoutRepository from '../repositories/workoutRepository';

import { getProfile } from './profileService';
import { getRoutineDetails } from './routineService';
import { getExercises } from './exerciseService';

import { getLocalDate } from '../utils/dateUtils';

import type { Workout } from '../models/Workout';
import type { WorkoutSet } from '../models/WorkoutSet';

import type {
  WorkoutDetails,
  DraftSetValues,
} from '../types/WorkoutDetails';

import type {
  PreviousExercisePerformance,
} from '../types/PreviousExercisePerformance';

function validateDate(date: string): void {

  const parsedDate = new Date(`${date}T12:00:00`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    getLocalDate(parsedDate) !== date
  ) {
    throw new Error('La fecha no es válida.');
  }

  if (date > getLocalDate()) {
    throw new Error(
      'No puedes registrar entrenamientos en fechas futuras.'
    );
  }
}

export async function getWorkoutByDate(
  profileId: string,
  date: string = getLocalDate()
): Promise<WorkoutDetails | undefined> {

  validateDate(date);

  return await workoutRepository.getWorkoutByDate(
    profileId,
    date
  );
}

export async function getWorkoutDetails(
  profileId: string,
  workoutId: string
): Promise<WorkoutDetails> {

  return await workoutRepository.getWorkoutDetails(
    profileId,
    workoutId
  );
}

export async function startWorkout(
  profileId: string,
  routineDayId: string,
  date: string = getLocalDate()
): Promise<WorkoutDetails> {

  validateDate(date);

  const profile = await getProfile();

  if (!profile || profile.id !== profileId) {
    throw new Error('El perfil no existe.');
  }

  const existing = await workoutRepository.getWorkoutByDate(
    profileId,
    date
  );

  if (existing) {
    return existing;
  }

  if (!profile.activeRoutineId) {
    throw new Error('No tienes una rutina activa.');
  }

  const details = await getRoutineDetails(
    profileId,
    profile.activeRoutineId
  );

  const routineDay = details.days.find(
    day => day.id === routineDayId
  );

  if (!routineDay) {
    throw new Error('El día de entrenamiento no existe.');
  }

  const routineExercises = details.exercises
    .filter(item => item.routineDayId === routineDayId)
    .sort((a, b) => a.position - b.position);

  if (routineExercises.length === 0) {
    throw new Error(
      'El día no tiene ejercicios registrados.'
    );
  }

  const exercises = await getExercises();

  const previousPerformances =
    await workoutRepository.getPreviousExercisePerformances(
      profileId,
      routineExercises.map(item => item.exerciseId),
      date
    );

  const timestamp = new Date().toISOString();

  const workout: Workout = {
    id: crypto.randomUUID(),

    profileId,

    routineId: details.routine.id,
    routineDayId: routineDay.id,

    routineName: details.routine.name,
    dayName: routineDay.name,

    date,
    bodyWeightKg: profile.bodyWeightKg,

    status: 'DRAFT',

    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
  };

  const sets: WorkoutSet[] = routineExercises.flatMap(
    (routineExercise, exerciseIndex) => {

      const exercise = exercises.find(
        item => item.id === routineExercise.exerciseId
      );

      if (!exercise) {
        throw new Error(
          'Uno de los ejercicios no está disponible.'
        );
      }

      const previous = previousPerformances.get(
        exercise.id
      );

      const previousSets = previous?.sets.filter(
        set => set.exerciseLoadType === exercise.loadType
      ) ?? [];

      const templates: (WorkoutSet | null)[] =
        previousSets.length > 0
          ? previousSets
          : Array.from({ length: 3 }, () => null);

      return templates.map(
        (previousSet, setIndex): WorkoutSet => ({

          id: crypto.randomUUID(),
          workoutId: workout.id,

          exerciseId: exercise.id,
          exerciseName: exercise.name,
          exerciseLoadType: exercise.loadType,

          exercisePosition: exerciseIndex + 1,
          setNumber: setIndex + 1,

          weightKg:
            exercise.loadType === 'BODYWEIGHT'
              ? 0
              : previousSet?.weightKg ?? null,

          reps: previousSet?.reps ?? null,

          rir: null,

          pause: previousSet?.pause ?? false,

          completed: false,
        })
      );
    }
  );

  return await workoutRepository.insertWorkout(
    workout,
    sets
  );
}

function validateSetValues(
  values: DraftSetValues
): void {

  if (
    values.weightKg !== null &&
    (
      !Number.isFinite(values.weightKg) ||
      values.weightKg < 0
    )
  ) {
    throw new Error('El peso no es válido.');
  }

  if (
    values.reps !== null &&
    (
      !Number.isInteger(values.reps) ||
      values.reps <= 0
    )
  ) {
    throw new Error(
      'Las repeticiones deben ser un número entero positivo.'
    );
  }

  if (
    values.rir !== null &&
    (
      !Number.isFinite(values.rir) ||
      values.rir < 0
    )
  ) {
    throw new Error('El RIR no puede ser negativo.');
  }

  if (
    values.completed &&
    (
      values.weightKg === null ||
      values.reps === null
    )
  ) {
    throw new Error(
      'Debes introducir el peso y las repeticiones antes de completar la serie.'
    );
  }
}

export async function updateDraftSet(
  profileId: string,
  workoutId: string,
  setId: string,
  values: DraftSetValues
): Promise<WorkoutSet> {

  validateSetValues(values);

  return await workoutRepository.updateDraftSet(
    profileId,
    workoutId,
    setId,
    values
  );
}

export async function getPreviousExercisePerformances(
  profileId: string,
  exerciseIds: string[],
  beforeDate: string = getLocalDate()
): Promise<Map<string, PreviousExercisePerformance>> {

  validateDate(beforeDate);

  return await workoutRepository.getPreviousExercisePerformances(
    profileId,
    exerciseIds,
    beforeDate
  );
}

export async function finishWorkout(
  profileId: string,
  workoutId: string
): Promise<WorkoutDetails> {

  return await workoutRepository.finishWorkout(
    profileId,
    workoutId
  );
}

export async function reopenWorkout(
  profileId: string,
  workoutId: string
): Promise<WorkoutDetails> {

  return await workoutRepository.reopenWorkout(
    profileId,
    workoutId
  );
}

export async function deleteWorkout(
  profileId: string,
  workoutId: string
): Promise<void> {

  return await workoutRepository.deleteWorkout(
    profileId,
    workoutId
  );
}