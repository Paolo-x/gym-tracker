import Dexie, { type Table } from 'dexie';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';
import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';
import type { ExerciseMuscle } from '../models/ExerciseMuscle';

import { initialMuscleGroups } from '../constants/muscleGroups';

class GymTrackerDatabase extends Dexie {
  declare profiles: Table<Profile, string>;
  declare bodyWeightHistory: Table<BodyWeightHistory, string>;
  declare exercises: Table<Exercise, string>;
  declare muscleGroups: Table<MuscleGroup, string>;
  declare exerciseMuscles: Table<ExerciseMuscle, string>;

  constructor() {
    super('GymTrackerDB');

    this.version(1).stores({
      profiles: 'id',
      bodyWeightHistory: 'id, profileId, date',
    });

    this.version(2).stores({
      exercises: 'id, name, rmKind',
      muscleGroups: 'id, &name',
      exerciseMuscles:
        'id, exerciseId, muscleGroupId, &[exerciseId+muscleGroupId]',
    }).upgrade(async (transaction) => {
      await transaction
        .table('muscleGroups')
        .bulkPut(initialMuscleGroups);
    });

    this.on('populate', async (transaction) => {
      await transaction
        .table('muscleGroups')
        .bulkPut(initialMuscleGroups);
    });
  }
}

export const db = new GymTrackerDatabase();