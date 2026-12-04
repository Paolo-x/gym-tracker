import Dexie, { type Table } from 'dexie';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

class GymTrackerDatabase extends Dexie {
  declare profiles: Table<Profile, string>;
  declare bodyWeightHistory: Table<BodyWeightHistory, string>;

  constructor() {
    super('GymTrackerDB');

    this.version(1).stores({
      profiles: 'id',
      bodyWeightHistory: 'id, profileId, date',
    });
  }
}

export const db = new GymTrackerDatabase();