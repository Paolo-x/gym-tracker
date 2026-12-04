import * as progressRepository
  from '../repositories/progressRepository';

import {
  getLocalDate,
  addDays,
} from '../utils/dateUtils';

import type {
  ProgressPeriod,
  ExerciseProgressSample,
  ProgressExercise,
  ProgressPoint,
  ExerciseProgress,
} from '../types/ExerciseProgress';

const periodMonths: Record<ProgressPeriod, number> = {
  '1M': 1,
  '3M': 3,
  '6M': 6,
  '1A': 12,
};

function getExerciseKey(
  sample: ExerciseProgressSample
): string {

  return `${sample.exerciseId}:${sample.loadType}`;
}

function isBetterSample(
  candidate: ExerciseProgressSample,
  current: ExerciseProgressSample
): boolean {

  if (candidate.weightKg !== current.weightKg) {

    return candidate.weightKg > current.weightKg;
  }

  return candidate.reps > current.reps;
}

export async function getProgressSamples(
  profileId: string,
  today: string = getLocalDate()
): Promise<ExerciseProgressSample[]> {

  return await progressRepository
    .getExerciseProgressSamples(
      profileId,
      today
    );
}

export function getProgressExercises(
  samples: ExerciseProgressSample[]
): ProgressExercise[] {

  const exercises = new Map<
    string,
    ProgressExercise
  >();

  const sortedSamples = [...samples].sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  for (const sample of sortedSamples) {

    const key = getExerciseKey(sample);

    exercises.set(key, {
      key,

      exerciseId: sample.exerciseId,

      name: sample.exerciseName,

      loadType: sample.loadType,
    });
  }

  return [...exercises.values()].sort(
    (a, b) => a.name.localeCompare(b.name, 'es')
  );
}

function getPeriodStart(
  period: ProgressPeriod,
  today: string
): Date {

  const currentDate = new Date(
    `${today}T12:00:00`
  );

  return new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() -
      periodMonths[period] + 1,

    1,
    12
  );
}

function getBestSample(
  samples: ExerciseProgressSample[]
): ExerciseProgressSample | null {

  let best: ExerciseProgressSample | null = null;

  for (const sample of samples) {

    if (!best || isBetterSample(sample, best)) {

      best = sample;
    }
  }

  return best;
}

export function buildExerciseProgress(
  samples: ExerciseProgressSample[],
  exerciseKey: string,
  period: ProgressPeriod,
  today: string = getLocalDate()
): ExerciseProgress {

  const startDate = getPeriodStart(
    period,
    today
  );

  const startDateKey = getLocalDate(
    startDate
  );

  const filteredSamples = samples.filter(
    sample =>
      getExerciseKey(sample) === exerciseKey &&
      sample.date >= startDateKey &&
      sample.date <= today
  );

  // Seleccionamos la mejor serie de cada día.

  const dailyBest = new Map<
    string,
    ExerciseProgressSample
  >();

  for (const sample of filteredSamples) {

    const existing = dailyBest.get(
      sample.date
    );

    if (
      !existing ||
      isBetterSample(sample, existing)
    ) {

      dailyBest.set(
        sample.date,
        sample
      );
    }
  }

  const dailySamples = [...dailyBest.values()]
    .sort(
      (a, b) => a.date.localeCompare(b.date)
    );

  // Agrupamos los máximos por día o por mes.

  const groupByDay = period === '1M';

  const groupedSamples = new Map<
    string,
    ExerciseProgressSample
  >();

  for (const sample of dailySamples) {

    const groupKey = groupByDay
      ? sample.date
      : sample.date.slice(0, 7);

    const existing = groupedSamples.get(
      groupKey
    );

    if (
      !existing ||
      isBetterSample(sample, existing)
    ) {

      groupedSamples.set(
        groupKey,
        sample
      );
    }
  }

  const points: ProgressPoint[] = [];

  let cursor = new Date(startDate);

  while (getLocalDate(cursor) <= today) {

    const date = getLocalDate(cursor);

    const groupKey = groupByDay
      ? date
      : date.slice(0, 7);

    const sample = groupedSamples.get(
      groupKey
    );

    points.push({
      date,

      weightKg: sample?.weightKg ?? null,

      reps: sample?.reps ?? null,
    });

    cursor = groupByDay

      ? addDays(cursor, 1)

      : new Date(
          cursor.getFullYear(),
          cursor.getMonth() + 1,
          1,
          12
        );
  }

  return {
    points,

    first: dailySamples[0] ?? null,

    best: getBestSample(dailySamples),

    latest:
      dailySamples[dailySamples.length - 1] ??
      null,

    trainingCount: dailySamples.length,
  };
}