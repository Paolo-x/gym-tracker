import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  TrendingUp,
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
  getProgressSamples,
  getProgressExercises,
  buildExerciseProgress,
} from '../services/progressService';

import { getLocalDate } from '../utils/dateUtils';

import type {
  ProgressPeriod,
  ExerciseProgressSample,
} from '../types/ExerciseProgress';

import './ExerciseProgressChart.css';

interface ExerciseProgressChartProps {
  profileId: string;
}

const periods: ProgressPeriod[] = [
  '1M',
  '3M',
  '6M',
  '1A',
];

function formatWeight(weightKg: number): string {

  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 3,
  }).format(weightKg);
}

function formatAxisDate(
  date: string,
  period: ProgressPeriod
): string {

  const parsedDate = new Date(
    `${date}T12:00:00`
  );

  return new Intl.DateTimeFormat(
    'es-CL',

    period === '1M'
      ? {
          day: 'numeric',
        }
      : {
          month: 'short',
        }

  ).format(parsedDate);
}

function formatTooltipDate(
  date: string,
  period: ProgressPeriod
): string {

  return new Intl.DateTimeFormat(
    'es-CL',

    period === '1M'
      ? {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }
      : {
          month: 'long',
          year: 'numeric',
        }

  ).format(
    new Date(`${date}T12:00:00`)
  );
}

function formatMark(
  sample: ExerciseProgressSample | null
): string {

  if (!sample) {
    return '—';
  }

  return `${formatWeight(
    sample.weightKg
  )} kg × ${sample.reps}`;
}

export default function ExerciseProgressChart({
  profileId,
}: ExerciseProgressChartProps) {

  const [samples, setSamples] = useState<
    ExerciseProgressSample[]
  >([]);

  const [selectedKey, setSelectedKey] =
    useState('');

  const [period, setPeriod] =
    useState<ProgressPeriod>('6M');

  const [today] = useState(
    () => getLocalDate()
  );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [reloadVersion, setReloadVersion] =
    useState(0);

  useEffect(() => {

    let active = true;

    async function loadProgress() {

      try {

        const result = await getProgressSamples(
          profileId,
          today
        );

        if (active) {

          setSamples(result);
          setError('');

        }

      } catch {

        if (active) {

          setError(
            'No se pudo cargar la evolución de tus ejercicios.'
          );

        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProgress();

    return () => {
      active = false;
    };

  }, [
    profileId,
    today,
    reloadVersion,
  ]);

  const exercises = useMemo(
    () => getProgressExercises(samples),
    [samples]
  );

  const selectedExercise =
    exercises.find(
      exercise => exercise.key === selectedKey
    ) ?? exercises[0];

  const activeExerciseKey =
    selectedExercise?.key ?? '';

  const progress = useMemo(
    () => buildExerciseProgress(
      samples,
      activeExerciseKey,
      period,
      today
    ),

    [
      samples,
      activeExerciseKey,
      period,
      today,
    ]
  );

  const hasData = progress.best !== null;

  const isWeighted =
    selectedExercise?.loadType === 'WEIGHTED';

  const isBodyweight =
    selectedExercise?.loadType === 'BODYWEIGHT';

  const recordedPoints = progress.points.filter(
    point => point.weightKg !== null
  ).length;

  const chartLabel = isWeighted
    ? 'Lastre máximo'
    : isBodyweight
      ? 'Carga adicional'
      : 'Peso máximo';

  return (
    <section className="home-card exercise-progress-section">

      <div className="section-header">

        <h2>Evolución de cargas</h2>

        <TrendingUp size={24} />

      </div>

      {loading ? (

        <p>Cargando evolución...</p>

      ) : error ? (

        <>

          <p className="form-error" role="alert">
            {error}
          </p>

          <button
            type="button"
            className="secondary-button full-width"

            onClick={() => {

              setLoading(true);

              setReloadVersion(
                previous => previous + 1
              );

            }}
          >
            Reintentar
          </button>

        </>

      ) : exercises.length === 0 ? (

        <div className="exercise-progress-empty">

          <ChartNoAxesCombined size={38} />

          <p>
            No hay entrenamientos registrados.
          </p>

          <span>
            Completa un entrenamiento para
            visualizar tu evolución.
          </span>

        </div>

      ) : (

        <>

          <label
            className="progress-exercise-label"
            htmlFor="progress-exercise"
          >
            Seleccionar ejercicio
          </label>

          <select
            id="progress-exercise"
            className="progress-exercise-select"
            value={activeExerciseKey}

            onChange={event =>
              setSelectedKey(event.target.value)
            }
          >

            {exercises.map(exercise => (

              <option
                key={exercise.key}
                value={exercise.key}
              >

                {exercise.name}

                {exercises.some(
                  item =>
                    item.exerciseId === exercise.exerciseId &&
                    item.key !== exercise.key
                )
                  ? exercise.loadType === 'WEIGHTED'
                    ? ' (lastre)'
                    : exercise.loadType === 'BODYWEIGHT'
                      ? ' (peso corporal)'
                      : ' (carga externa)'
                  : ''}

              </option>

            ))}

          </select>

          <div
            className="progress-period-selector"
            aria-label="Período del gráfico"
          >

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

          {!hasData ? (

            <div className="exercise-progress-empty">

              <ChartNoAxesCombined size={34} />

              <p>
                No hay registros en este período.
              </p>

              <span>
                Selecciona otro intervalo de tiempo.
              </span>

            </div>

          ) : (

            <>

              <div className="progress-best-mark">

                <span>
                  {chartLabel} del período
                </span>

                <strong>

                  {formatWeight(
                    progress.best?.weightKg ?? 0
                  )}

                  <span>kg</span>

                </strong>

                <p>
                  {formatMark(progress.best)}
                </p>

              </div>

              <div
                className="exercise-chart-container"
                role="group"
                aria-label={
                  `Evolución de ${selectedExercise.name}`
                }
              >

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <LineChart
                    data={progress.points}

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
                      dataKey="date"

                      tickFormatter={date =>
                        formatAxisDate(date, period)
                      }

                      tick={{
                        fill: '#a1a1aa',
                        fontSize: 11,
                      }}

                      axisLine={false}
                      tickLine={false}

                      minTickGap={10}
                    />

                    <YAxis
                      width={38}

                      tickFormatter={value =>
                        formatWeight(value)
                      }

                      tick={{
                        fill: '#a1a1aa',
                        fontSize: 11,
                      }}

                      axisLine={false}
                      tickLine={false}

                      domain={[
                        (minimum: number) =>
                          Math.max(
                            0,
                            Math.floor(
                              (minimum - 5) / 5
                            ) * 5
                          ),

                        (maximum: number) =>
                          Math.max(
                            5,
                            Math.ceil(
                              (maximum + 5) / 5
                            ) * 5
                          ),
                      ]}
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
                        formatTooltipDate(
                          String(label),
                          period
                        )
                      }

                      formatter={value => [
                        typeof value === 'number'
                          ? `${formatWeight(value)} kg`
                          : String(value ?? ''),

                        chartLabel,
                      ]}
                    />

                    <Line
                      type="linear"

                      dataKey="weightKg"

                      name={chartLabel}

                      stroke="#a78bfa"
                      strokeWidth={3}

                      connectNulls

                      dot={{
                        r: 4,
                        fill: '#a78bfa',
                        stroke: '#a78bfa',
                      }}

                      activeDot={{
                        r: 6,
                        stroke: '#ffffff',
                        strokeWidth: 2,
                      }}

                      isAnimationActive={false}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </div>

              {recordedPoints === 1 && (

                <p className="progress-chart-help">
                  Todavía hay un solo punto registrado
                  en este período.
                </p>

              )}

              {isBodyweight && (

                <p className="progress-chart-help">
                  Este ejercicio registra peso corporal
                  sin carga adicional.
                </p>

              )}

              <div className="progress-statistics">

                <div className="progress-stat-card">

                  <span>Primera marca</span>

                  <strong>
                    {formatMark(progress.first)}
                  </strong>

                </div>

                <div className="progress-stat-card">

                  <span>Última marca</span>

                  <strong>
                    {formatMark(progress.latest)}
                  </strong>

                </div>

                <div className="progress-stat-card">

                  <span>Mayor carga</span>

                  <strong>
                    {formatMark(progress.best)}
                  </strong>

                </div>

                <div className="progress-stat-card">

                  <span>Entrenamientos</span>

                  <strong>
                    {progress.trainingCount}
                  </strong>

                </div>

              </div>

              <p className="progress-chart-help">

                {period === '1M'
                  ? 'Máxima carga registrada por día.'
                  : 'Máxima carga registrada por mes.'}

              </p>

            </>

          )}

        </>

      )}

    </section>
  );
}