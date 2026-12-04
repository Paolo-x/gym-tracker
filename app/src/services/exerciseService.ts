import * as exerciseRepository from '../repositories/exerciseRepository';

import type {
  Exercise,
  LoadType,
  RmKind,
} from '../models/Exercise';

import type { ExerciseMuscle } from '../models/ExerciseMuscle';
import type { MuscleGroup } from '../models/MuscleGroup';

interface CreateExerciseInput {
  name: string;
  loadType: LoadType;
  rmKind?: RmKind | null;
  primaryMuscleId?: string | null;
  secondaryMuscleIds?: string[];
}

export async function getExercises(): Promise<Exercise[]> {
  return await exerciseRepository.getExercises();
}

export async function getMuscleGroups(): Promise<MuscleGroup[]> {
  return await exerciseRepository.getMuscleGroups();
}

export async function searchExercises(
  query: string
): Promise<Exercise[]> {
  const exercises = await exerciseRepository.getExercises();

  const normalizedQuery = query.trim().toLowerCase();

  return exercises.filter(exercise =>
    exercise.name.toLowerCase().includes(normalizedQuery)
  );
}

export async function createExercise(
  input: CreateExerciseInput
): Promise<Exercise> {

  const name = input.name.trim();

  if (name.length === 0) {
    throw new Error('El nombre del ejercicio es obligatorio.');
  }

  const timestamp = new Date().toISOString();

  const exercise: Exercise = {
    id: crypto.randomUUID(),
    name,
    loadType: input.loadType,
    rmKind: input.rmKind ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    archivedAt: null,
  };

  const muscles: ExerciseMuscle[] = [];

  if (input.primaryMuscleId) {
    muscles.push({
      id: crypto.randomUUID(),
      exerciseId: exercise.id,
      muscleGroupId: input.primaryMuscleId,
      role: 'PRIMARY',
    });
  }

  const secondaryMuscleIds = [
    ...new Set(input.secondaryMuscleIds ?? []),
  ];

  for (const muscleId of secondaryMuscleIds) {

    if (muscleId === input.primaryMuscleId) {
      continue;
    }

    muscles.push({
      id: crypto.randomUUID(),
      exerciseId: exercise.id,
      muscleGroupId: muscleId,
      role: 'SECONDARY',
    });
  }

  await exerciseRepository.insertExercise(exercise, muscles);

  return exercise;
}