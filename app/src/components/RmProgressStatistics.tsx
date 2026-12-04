import { useMemo } from 'react';

import {
  TrendingUp,
  Trophy,
  CalendarDays,
  ChevronDown,
} from 'lucide-react';

import { buildRmStatistics }
  from '../services/rmStatisticsService';

import type {
  RecordComparison,
} from '../services/personalRecordService';

import type {
  RmProgress,
} from '../services/rmProgressService';

import './RmProgressStatistics.css';

interface RmProgressStatisticsProps {
  progress: RmProgress;
}

function formatNumber(value: number): string {

  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 3,
  }).format(value);
}

function formatSigned(value: number): string {

  const rounded = Number(value.toFixed(3));

  return `${rounded > 0 ? '+' : ''}${formatNumber(rounded)}`;
}

function formatMonth(month: string): string {

  return new Intl.DateTimeFormat('es-CL', {
    month: 'long',
    year: 'numeric',
  }).format(
    new Date(`${month}-01T12:00:00`)
  );
}

function formatComparison(
  comparison: RecordComparison
): string {

  const weight =
    `${formatSigned(comparison.differenceKg)} kg`;

  if (comparison.percentage === null) {
    return weight;
  }

  const percentage = Number(
    comparison.percentage.toFixed(2)
  );

  return `${weight} (${formatSigned(percentage)} %)`;
}

function getComparisonClass(
  comparison: RecordComparison
): string {

  if (comparison.differenceKg > 0) {
    return 'rm-stat-positive';
  }

  if (comparison.differenceKg < 0) {
    return 'rm-stat-negative';
  }

  return 'rm-stat-neutral';
}

export default function RmProgressStatistics({
  progress,
}: RmProgressStatisticsProps) {

  const statistics = useMemo(
    () => buildRmStatistics(progress),
    [progress]
  );

  if (progress.recordCount === 0) {
    return null;
  }

  return (
    <section className="rm-statistics">

      <div className="rm-statistics-heading">

        <h3>Estadísticas de rendimiento</h3>

        <TrendingUp size={20} />

      </div>

      <article className="rm-statistic-card">

        <div className="rm-statistic-title">

          <TrendingUp size={18} />

          <span>Progreso acumulado</span>

        </div>

        {statistics.accumulated ? (

          <strong
            className={getComparisonClass(
              statistics.accumulated
            )}
          >
            {formatComparison(
              statistics.accumulated
            )}
          </strong>

        ) : (

          <p>
            Registra otro RM para comparar tu progreso.
          </p>

        )}

        {statistics.accumulated &&
          progress.first &&
          progress.latest && (

          <p>

            {formatNumber(progress.first.weightKg)}
            {' kg → '}
            {formatNumber(progress.latest.weightKg)}
            {' kg'}

          </p>

        )}

      </article>

      {statistics.bestMonth && (

        <article className="rm-statistic-card">

          <div className="rm-statistic-title">

            <Trophy size={18} />

            <span>Mejor mes</span>

          </div>

          <strong className="rm-statistic-month">

            {formatMonth(
              statistics.bestMonth.month
            )}

          </strong>

          <p>

            {formatNumber(
              statistics.bestMonth.best.weightKg
            )} kg × 1

          </p>

        </article>

      )}

      <article className="rm-statistic-card">

        <div className="rm-statistic-title">

          <CalendarDays size={18} />

          <span>Mes de mayor mejora</span>

        </div>

        {statistics.mostImprovedMonth?.comparison ? (

          <>

            <strong className="rm-statistic-month">

              {formatMonth(
                statistics.mostImprovedMonth.month
              )}

            </strong>

            <strong className="rm-stat-positive">

              {formatComparison(
                statistics.mostImprovedMonth.comparison
              )}

            </strong>

            {statistics.mostImprovedMonth.previousMonth && (

              <p>
                Respecto a{' '}
                {formatMonth(
                  statistics.mostImprovedMonth.previousMonth
                )}
              </p>

            )}

          </>

        ) : (

          <p>

            {statistics.monthly.length < 2

              ? 'Todavía no hay suficientes meses para comparar.'

              : 'No se registraron mejoras entre meses.'}

          </p>

        )}

      </article>

      <details className="rm-monthly-details">

        <summary>

          <span>Ver comparaciones mensuales</span>

          <ChevronDown size={18} />

        </summary>

        <div className="rm-monthly-list">

          {[...statistics.monthly]
            .reverse()
            .map(item => (

              <article
                key={item.month}
                className="rm-monthly-item"
              >

                <div className="rm-monthly-mark">

                  <span className="rm-statistic-month">

                    {formatMonth(item.month)}

                  </span>

                  <strong>

                    {formatNumber(
                      item.best.weightKg
                    )} kg × 1

                  </strong>

                </div>

                <div className="rm-monthly-comparison">

                  {item.comparison ? (

                    <>

                      <strong
                        className={getComparisonClass(
                          item.comparison
                        )}
                      >

                        {formatComparison(
                          item.comparison
                        )}

                      </strong>

                      {item.previousMonth && (

                        <span>

                          vs. {formatMonth(
                            item.previousMonth
                          )}

                        </span>

                      )}

                    </>

                  ) : (

                    <span>Marca inicial del período</span>

                  )}

                </div>

              </article>

            ))}

        </div>

      </details>

    </section>
  );
}