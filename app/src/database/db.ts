import Dexie, { type Table } from 'dexie';

import type { Profile } from '../models/Profile';
import type { BodyWeightHistory } from '../models/BodyWeightHistory';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';
import type { ExerciseMuscle } from '../models/ExerciseMuscle';

import type { Routine } from '../models/Routine';
import type { RoutineDay } from '../models/RoutineDay';
import type { RoutineExercise } from '../models/RoutineExercise';
import type { WeeklySchedule } from '../models/WeeklySchedule';

import type { Workout } from '../models/Workout';
import type { WorkoutSet } from '../models/WorkoutSet';

import { initialMuscleGroups } from '../constants/muscleGroups';

class GymTrackerDatabase extends Dexie {

  declare profiles: Table<Profile, string>;

  declare bodyWeightHistory: Table<BodyWeightHistory, string>;

  declare exercises: Table<Exercise, string>;

  declare muscleGroups: Table<MuscleGroup, string>;

  declare exerciseMuscles: Table<ExerciseMuscle, string>;

  declare routines: Table<Routine, string>;

  declare routineDays: Table<RoutineDay, string>;

  declare routineExercises: Table<RoutineExercise, string>;

  declare weeklySchedules: Table<WeeklySchedule, string>;

  declare workouts: Table<Workout, string>;

  declare workoutSets: Table<WorkoutSet, string>;

  constructor() {

    super('GymTrackerDB');

    // Versión 1: Perfil y peso corporal

    this.version(1).stores({
      profiles: 'id',
      bodyWeightHistory: 'id, profileId, date',
    });

    // Versión 2: Ejercicios y grupos musculares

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

    // Versión 3: Rutinas y planificación semanal

    this.version(3).stores({

      routines:
        'id, profileId, name',

      routineDays:
        'id, routineId, [routineId+position]',

      routineExercises:
        'id, routineDayId, exerciseId, [routineDayId+position], &[routineDayId+exerciseId]',

      weeklySchedules:
        'id, routineId, routineDayId, &[routineId+weekday]',

    });

    // Versión 4: Entrenamientos y series

    this.version(4).stores({

      workouts:
        'id, profileId, routineId, routineDayId, date, status, &[profileId+date], [profileId+status]',

      workoutSets:
        'id, workoutId, exerciseId, [workoutId+exercisePosition], &[workoutId+exerciseId+setNumber]',

    });

    // Datos iniciales para instalaciones nuevas

    this.on('populate', async (transaction) => {

      await transaction
        .table('muscleGroups')
        .bulkPut(initialMuscleGroups);

    });
  }
}

export const db = new GymTrackerDatabase();