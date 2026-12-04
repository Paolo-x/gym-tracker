import { liveQuery } from 'dexie';

import { getPersonalRecords }
  from './personalRecordService';

import { getLocalDate }
  from '../utils/dateUtils';

import type {
  PersonalRecordHistory,
} from '../models/PersonalRecordHistory';

export type RmProgressPeriod =
  | '1M'
  | '3M'
  | '6M'
  | '1A';

export interface RmProgressPoint {
  id: string;
  key: string;
  date: string;
  sequence: number;
  weightKg: number;
}

export interface RmProgress {
  points: RmProgressPoint[];

  first: RmProgressPoint | null;
  latest: RmProgressPoint | null;
  best: RmProgressPoint | null;

  recordCount: number;
}

const periodMonths: Record<RmProgressPeriod, number> = {
  '1M': 1,
  '3M': 3,
  '6M': 6,
  '1A': 12,
};

export function observeRmProgress(
  profileId: string
) {

  return liveQuery(() =>
    getPersonalRecords(profileId)
  );
}

function getPeriodStart(
  period: RmProgressPeriod,
  today: string
): string {

  const currentDate = new Date(
    `${today}T12:00:00`
  );

  const startDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() -
      periodMonths[period] + 1,
    1,
    12
  );

  return getLocalDate(startDate);
}

export function buildRmProgress(
  history: PersonalRecordHistory[],
  period: RmProgressPeriod,
  today: string = getLocalDate()
): RmProgress {

  const startDate = getPeriodStart(
    period,
    today
  );

  const points: RmProgressPoint[] = history

    .filter(item =>
      item.date >= startDate &&
      item.date <= today &&
      Number.isFinite(item.weightKg) &&
      item.weightKg >= 0
    )

    .sort((a, b) =>
      a.date.localeCompare(b.date) ||
      a.sequence - b.sequence
    )

    .map(item => ({

      id: item.id,

      key: `${item.date}#${item.sequence}`,

      date: item.date,

      sequence: item.sequence,

      weightKg: item.weightKg,

    }));

  let best: RmProgressPoint | null = null;

  for (const point of points) {

    if (
      !best ||
      point.weightKg > best.weightKg
    ) {
      best = point;
    }
  }

  return {

    points,

    first: points[0] ?? null,

    latest: points[points.length - 1] ?? null,

    best,

    recordCount: points.length,

  };
}