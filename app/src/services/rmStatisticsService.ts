import { calculateRecordComparison }
  from './personalRecordService';

import type {
  RecordComparison,
} from './personalRecordService';

import type {
  RmProgress,
  RmProgressPoint,
} from './rmProgressService';

export interface MonthlyRmStatistic {
  month: string;
  best: RmProgressPoint;
  previousMonth: string | null;
  comparison: RecordComparison | null;
}

export interface RmStatistics {
  accumulated: RecordComparison | null;

  bestMonth: MonthlyRmStatistic | null;

  mostImprovedMonth: MonthlyRmStatistic | null;

  monthly: MonthlyRmStatistic[];
}

export function buildRmStatistics(
  progress: RmProgress
): RmStatistics {

  const monthlyBest = new Map<
    string,
    RmProgressPoint
  >();

  for (const point of progress.points) {

    const month = point.date.slice(0, 7);

    const existing = monthlyBest.get(month);

    if (
      !existing ||
      point.weightKg > existing.weightKg
    ) {
      monthlyBest.set(month, point);
    }
  }

  const sortedMonths = [...monthlyBest.entries()]
    .sort(([a], [b]) => a.localeCompare(b));

  const monthly: MonthlyRmStatistic[] =
    sortedMonths.map(([month, best], index) => {

      const previous = sortedMonths[index - 1];

      return {

        month,

        best,

        previousMonth: previous?.[0] ?? null,

        comparison: previous
          ? calculateRecordComparison(
              previous[1].weightKg,
              best.weightKg
            )
          : null,
      };
    });

  let bestMonth: MonthlyRmStatistic | null = null;

  let mostImprovedMonth:
    MonthlyRmStatistic | null = null;

  for (const month of monthly) {

    if (
      !bestMonth ||
      month.best.weightKg > bestMonth.best.weightKg
    ) {
      bestMonth = month;
    }

    if (
      month.comparison &&
      month.comparison.differenceKg > 0 &&
      (
        !mostImprovedMonth ||
        month.comparison.differenceKg >
          (mostImprovedMonth.comparison?.differenceKg ?? 0)
      )
    ) {
      mostImprovedMonth = month;
    }
  }

  const accumulated =
    progress.first &&
    progress.latest &&
    progress.recordCount > 1

      ? calculateRecordComparison(
          progress.first.weightKg,
          progress.latest.weightKg
        )

      : null;

  return {
    accumulated,
    bestMonth,
    mostImprovedMonth,
    monthly,
  };
}