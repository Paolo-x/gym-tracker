import { useEffect, useMemo, useState } from 'react';

import {
  Scale,
  ChevronDown,
  ChartNoAxesCombined,
} from 'lucide-react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import {
  observeBodyWeightHistory,
} from '../services/profileService';

import { getLocalDate } from '../utils/dateUtils';

import type {
  BodyWeightHistory,
} from '../models/BodyWeightHistory';

import type { Profile } from '../models/Profile';

import './BodyWeightProgress.css';

type WeightPeriod = '1M' | '3M' | '6M' | '1A';

const periods: WeightPeriod[] = [
  '1M',
  '3M',
  '6M',
  '1A',
];

const periodMonths: Record<WeightPeriod, number> = {
  '1M': 1,
  '3M': 3,
  '6M': 6,
  '1A': 12,
};

function formatWeight(weight: number): string {

  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 2,
  }).format(weight);
}

function formatDate(
  timestamp: number,
  full: boolean = false
): string {

  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',

    ...(full ? { year: 'numeric' } : {}),

    timeZone: 'UTC',
  }).format(new Date(timestamp));
}

function getPeriodStart(
  period: WeightPeriod,
  today: string
): string {

  const current = new Date(`${today}T12:00:00`);

  return getLocalDate(
    new Date(
      current.getFullYear(),
      current.getMonth() - periodMonths[period] + 1,
      1,
      12
    )
  );
}

function BodyWeightContent({
  profileId,
}: {
  profileId: string;
}) {

  const [history, setHistory] =
    useState<BodyWeightHistory[]>([]);

  const [period, setPeriod] =
    useState<WeightPeriod>('6M');

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [reloadVersion, setReloadVersion] =
    useState(0);

  const today = getLocalDate();

  useEffect(() => {

    const subscription = observeBodyWeightHistory(
      profileId
    ).subscribe({

      next: result => {
        setHistory(result);
        setLoading(false);
        setError('');
      },

      error: () => {
        setError(
          'No se pudo cargar el historial de peso corporal.'
        );

        setLoading(false);
      },
    });

    return () => {
      subscription.unsubscribe();
    };

  }, [profileId, reloadVersion]);

  const dailyHistory = useMemo(() => {

    const records = new Map<string, BodyWeightHistory>();

    for (const item of history) {

      if (
        item.date > today ||
        !Number.isFinite(item.weightKg) ||
        item.weightKg <= 0
      ) {
        continue;
      }

      const existing = records.get(item.date);

      if (
        !existing ||
        item.recordedAt > existing.recordedAt
      ) {
        records.set(item.date, item);
      }
    }

    return [...records.values()].sort(
      (a, b) => a.date.localeCompare(b.date)
    );

  }, [history, today]);

  const points = useMemo(() => {

    const start = getPeriodStart(period, today);

    return dailyHistory
      .filter(item => item.date >= start)
      .map(item => ({
        ...item,

        timestamp: Date.parse(
          `${item.date}T00:00:00Z`
        ),
      }));

  }, [dailyHistory, period, today]);

  const first = points[0];

  const latest = points[points.length - 1];

  const difference = first && latest
    ? latest.weightKg - first.weightKg
    : 0;

  const roundedDifference =
    Number(difference.toFixed(2));

  if (loading) {
    return <p>Cargando evolución del peso...</p>;
  }

  if (error) {

    return (
      <>
        <p className="form-error" role="alert">
          {error}
        </p>

        <button
          type="button"
          className="secondary-button full-width"
          onClick={() => {
            setLoading(true);
            setReloadVersion(previous => previous + 1);
          }}
        >
          Reintentar
        </button>
      </>
    );
  }

  return (
    <div className="body-weight-content">

      {dailyHistory.length < 2 ? (

        <div className="body-weight-empty">

          <ChartNoAxesCombined size={36} />

          <strong>
            Aún no hay suficiente información
          </strong>

          <p>
            Necesitas al menos dos registros de peso
            corporal en fechas diferentes para
            visualizar tu evolución.
          </p>

        </div>

      ) : (

        <>

          <div className="progress-period-selector">

            {periods.map(item => (

              <button
                key={item}
                type="button"
                className={
                  `progress-period-button ${
                    period === item
                      ? 'progress-period-active'
                      : ''
                  }`
                }
                aria-pressed={period === item}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>

            ))}

          </div>

          {points.length < 2 ? (

            <div className="body-weight-empty">

              <ChartNoAxesCombined size={34} />

              <strong>
                Información insuficiente en este período
              </strong>

              <p>
                Selecciona un período que incluya
                al menos dos registros de peso corporal.
              </p>

            </div>

          ) : (

            <>

              <div className="body-weight-chart">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <LineChart
                    data={points}
                    margin={{
                      top: 12,
                      right: 12,
                      left: 0,
                      bottom: 4,
                    }}
                  >

                    <CartesianGrid
                      stroke="#3f3f46"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="timestamp"
                      type="number"
                      scale="time"
                      domain={['dataMin', 'dataMax']}
                      tickFormatter={value =>
                        formatDate(Number(value))
                      }
                      tick={{
                        fill: '#a1a1aa',
                        fontSize: 11,
                      }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={14}
                    />

                    <YAxis
                      width={40}
                      domain={[
                        (minimum: number) =>
                          Math.max(0, Math.floor(minimum - 1)),

                        (maximum: number) =>
                          Math.ceil(maximum + 1),
                      ]}
                      tick={{
                        fill: '#a1a1aa',
                        fontSize: 11,
                      }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={value =>
                        formatWeight(Number(value))
                      }
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#27272a',
                        border: '1px solid #52525b',
                        borderRadius: '10px',
                      }}
                      labelStyle={{
                        color: '#d4d4d8',
                      }}
                      itemStyle={{
                        color: '#c4b5fd',
                      }}
                      labelFormatter={label =>
                        formatDate(Number(label), true)
                      }
                      formatter={value => [
                        typeof value === 'number'
                          ? `${formatWeight(value)} kg`
                          : String(value ?? ''),
                        'Peso corporal',
                      ]}
                    />

                    <Line
                      type="linear"
                      dataKey="weightKg"
                      stroke="#a78bfa"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: '#a78bfa',
                      }}
                      activeDot={{ r: 6 }}
                      isAnimationActive={false}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </div>

              <div className="body-weight-statistics">

                <article>

                  <span>Peso inicial del período</span>

                  <strong>
                    {formatWeight(first.weightKg)} kg
                  </strong>

                </article>

                <article>

                  <span>Último peso del período</span>

                  <strong>
                    {formatWeight(latest.weightKg)} kg
                  </strong>

                </article>

                <article>

                  <span>Variación de peso</span>

                  <strong>

                    {roundedDifference > 0 ? '+' : ''}

                    {formatWeight(roundedDifference)} kg

                  </strong>

                </article>

                <article>

                  <span>Registros</span>

                  <strong>{points.length}</strong>

                </article>

              </div>

            </>

          )}

        </>

      )}

      {dailyHistory.length > 0 && (

        <details className="body-weight-history">

          <summary>

            <span>
              Ver historial ({dailyHistory.length})
            </span>

            <ChevronDown size={18} />

          </summary>

          {[...dailyHistory].reverse().map(item => (

            <div
              className="body-weight-history-item"
              key={item.id}
            >

              <span>

                {formatDate(
                  Date.parse(`${item.date}T00:00:00Z`),
                  true
                )}

              </span>

              <strong>
                {formatWeight(item.weightKg)} kg
              </strong>

            </div>

          ))}

        </details>

      )}

    </div>
  );
}

export default function BodyWeightProgress({
  profile,
}: {
  profile: Profile;
}) {

  const [expanded, setExpanded] = useState(false);

  return (
    <section className="home-card body-weight-section">

      <h2 className="rm-evolution-heading">

        <button
          type="button"
          className="rm-evolution-toggle"
          aria-expanded={expanded}
          aria-controls="body-weight-panel"
          onClick={() =>
            setExpanded(previous => !previous)
          }
        >

          <span className="rm-evolution-title">

            <Scale size={23} />

            <span>Peso corporal</span>

          </span>

          <ChevronDown
            size={22}
            className="rm-evolution-chevron"
          />

        </button>

      </h2>

      <div className="body-weight-current">

        <strong>
          {formatWeight(profile.bodyWeightKg)} kg
        </strong>

        <span>Peso actual</span>

      </div>

      <div
        id="body-weight-panel"
        hidden={!expanded}
      >

        {expanded && (

          <BodyWeightContent
            profileId={profile.id}
          />

        )}

      </div>

    </section>
  );
}