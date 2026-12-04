import { db } from '../database/db';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';
import type { ExerciseMuscle } from '../models/ExerciseMuscle';

export async function getExercises(): Promise<Exercise[]> {
  return await db.exercises
    .filter(exercise => exercise.archivedAt === null)
    .sortBy('name');
}

export async function getExerciseById(
  id: string
): Promise<Exercise | undefined> {
  return await db.exercises.get(id);
}

export async function getMuscleGroups(): Promise<MuscleGroup[]> {
  return await db.muscleGroups.orderBy('name').toArray();
}

export async function getExerciseMuscles(
  exerciseId: string
): Promise<ExerciseMuscle[]> {
  return await db.exerciseMuscles
    .where('exerciseId')
    .equals(exerciseId)
    .toArray();
}

export async function insertExercise(
  exercise: Exercise,
  muscles: ExerciseMuscle[]
): Promise<void> {
  await db.transaction(
    'rw',
    db.exercises,
    db.exerciseMuscles,
    db.muscleGroups,
    async () => {

      const existing = await db.exercises
        .where('name')
        .equalsIgnoreCase(exercise.name)
        .filter(item => item.archivedAt === null)
        .first();

      if (existing) {
        throw new Error('Ya existe un ejercicio con ese nombre.');
      }

      for (const muscle of muscles) {
        const exists = await db.muscleGroups.get(
          muscle.muscleGroupId
        );

        if (!exists) {
          throw new Error('El grupo muscular no existe.');
        }
      }

      await db.exercises.add(exercise);

      if (muscles.length > 0) {
        await db.exerciseMuscles.bulkAdd(muscles);
      }
    }
  );
}