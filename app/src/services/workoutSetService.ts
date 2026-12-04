import * as workoutSetRepository
  from '../repositories/workoutSetRepository';

import type { WorkoutDetails } from '../types/WorkoutDetails';

export async function addSet(
  profileId: string,
  workoutId: string,
  exerciseId: string
): Promise<WorkoutDetails> {

  if (!profileId || !workoutId || !exerciseId) {
    throw new Error('Los identificadores no son válidos.');
  }

  return await workoutSetRepository.addDraftSet(
    profileId,
    workoutId,
    exerciseId
  );
}

export async function removeSet(
  profileId: string,
  workoutId: string,
  setId: string
): Promise<WorkoutDetails> {

  if (!profileId || !workoutId || !setId) {
    throw new Error('Los identificadores no son válidos.');
  }

  return await workoutSetRepository.removeDraftSet(
    profileId,
    workoutId,
    setId
  );
}