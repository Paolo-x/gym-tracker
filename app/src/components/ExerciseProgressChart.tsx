import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  TrendingUp,
  ChartNoAxesCombined,
  ChevronDown,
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

import RmProgressStatistics
  from './RmProgressStatistics';

import {
  observeRmProgress,
  buildRmProgress,
} from '../services/rmProgressService';

import type {
  RmProgressPeriod,
  RmProgressPoint,
} from '../services/rmProgressService';

import type {
  PersonalRecordDetails,
} from '../models/PersonalRecordHistory';

import { defaultPersonalRecords }
  from '../constants/personalRecords';

import { getLocalDate } from '../utils/dateUtils';

import './ExerciseProgressChart.css';
import '../pages/ProgressPage.css';

interface ExerciseProgressChartProps {
  profileId: string;
}

const periods: RmProgressPeriod[] = [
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

function formatAxisDate(key: string): string {

  const date = key.split('#')[0];

  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',
  }).format(
    new Date(`${date}T12:00:00`)
  );
}

function formatTooltipDate(key: string): string {

  const date = key.split('#')[0];

  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(
    new Date(`${date}T12:00:00`)
  );
}

function formatMark(
  point: RmProgressPoint | null
): string {

  if (!point) {
    return '—';
  }

  return `${formatWeight(point.weightKg)} kg × 1`;
}


/* ========================================
   CONTENIDO DE EVOLUCIÓN
======================================== */

function RmEvolutionContent({
  profileId,
}: ExerciseProgressChartProps) {

  const [records, setRecords] = useState<
    PersonalRecordDetails[]
  >([]);

  const [selectedKey, setSelectedKey] =
    useState('');

  const [period, setPeriod] =
    useState<RmProgressPeriod>('6M');

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [reloadVersion, setReloadVersion] =
    useState(0);

  const today = getLocalDate();

  useEffect(() => {

    const subscription = observeRmProgress(
      profileId
    ).subscribe({

      next: result => {

        setRecords(result);
        setError('');
        setLoading(false);

      },

      error: () => {

        setError(
          'No se pudo cargar la evolución de tus RM.'
        );

        setLoading(false);
      },

    });

    return () => {
      subscription.unsubscribe();
    };

  }, [profileId, reloadVersion]);

  const availableRecords = useMemo(() => {

    return defaultPersonalRecords.flatMap(item => {

      const details = records.find(
        entry =>
          entry.record.recordKey === item.key
      );

      return details ? [details] : [];
    });

  }, [records]);

  const selectedRecord =

    availableRecords.find(
      item =>
        item.record.recordKey === selectedKey
    ) ?? availableRecords[0];

  const activeKey =
    selectedRecord?.record.recordKey ?? '';

  const selectedDefinition =
    defaultPersonalRecords.find(
      item => item.key === activeKey
    );

  const progress = useMemo(

    () => buildRmProgress(
      selectedRecord?.history ?? [],
      period,
      today
    ),

    [
      selectedRecord,
      period,
      today,
    ]
  );

  // Cantidad total de RM del ejercicio.

  const totalRecords =
    selectedRecord?.history.length ?? 0;

  const hasEnoughRecords =
    totalRecords >= 2;

  // Cantidad de RM dentro del período seleccionado.

  const hasEnoughPeriodRecords =
    progress.recordCount >= 2;

  const isWeighted =
    selectedDefinition?.weighted === true;

  const chartLabel = isWeighted
    ? 'RM de lastre'
    : 'RM';

  return (
    <div className="rm-evolution-content">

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

      ) : availableRecords.length === 0 ? (

        <div className="exercise-progress-empty">

          <ChartNoAxesCombined size={38} />

          <p>
            No hay récords personales registrados.
          </p>

          <span>
            Registra un RM para comenzar
            a visualizar tu evolución.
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
            value={activeKey}
            onChange={event =>
              setSelectedKey(event.target.value)
            }
          >

            {availableRecords.map(item => (

              <option
                key={item.record.recordKey}
                value={item.record.recordKey}
              >
                {item.record.exerciseName}
              </option>

            ))}

          </select>

          {!hasEnoughRecords ? (

            <div className="exercise-progress-empty">

              <ChartNoAxesCombined size={38} />

              <p>
                Aún no hay suficiente información
              </p>

              <span>
                Necesitas al menos dos RM registrados
                del mismo ejercicio para visualizar
                tu evolución y comparar tu progreso.
              </span>

            </div>

          ) : (

            <>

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

              {!hasEnoughPeriodRecords ? (

                <div className="exercise-progress-empty">

                  <ChartNoAxesCombined size={34} />

                  <p>
                    {progress.recordCount === 0
                      ? 'No hay RM registrados en este período.'
                      : 'Aún no hay suficiente información en este período.'}
                  </p>

                  <span>
                    Selecciona un período más amplio
                    que incluya al menos dos RM
                    para visualizar tu evolución.
                  </span>

                </div>

              ) : (

                <>

                  <div className="progress-best-mark">

                    <span>
                      {isWeighted
                        ? 'Mayor RM de lastre del período'
                        : 'Mayor RM del período'}
                    </span>

                    <strong>

                      {formatWeight(
                        progress.best?.weightKg ?? 0
                      )}

                      <span>kg × 1</span>

                    </strong>

                  </div>

                  <div
                    className="exercise-chart-container"
                    role="group"
                    aria-label={
                      `Evolución de ${
                        selectedRecord?.record.exerciseName ?? 'RM'
                      }`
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
                          dataKey="key"

                          tickFormatter={value =>
                            formatAxisDate(String(value))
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
                              String(label)
                            )
                          }

                          formatter={value => [

                            typeof value === 'number'
                              ? `${formatWeight(value)} kg × 1`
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

                          dot={{
                            r: 5,
                            fill: '#a78bfa',
                            stroke: '#a78bfa',
                          }}

                          activeDot={{
                            r: 7,
                            stroke: '#ffffff',
                            strokeWidth: 2,
                          }}

                          isAnimationActive={false}
                        />

                      </LineChart>

                    </ResponsiveContainer>

                  </div>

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

                      <span>Mayor RM</span>

                      <strong>
                        {formatMark(progress.best)}
                      </strong>

                    </div>

                    <div className="progress-stat-card">

                      <span>Marcas registradas</span>

                      <strong>
                        {progress.recordCount}
                      </strong>

                    </div>

                  </div>

                  <RmProgressStatistics
                    key={`${activeKey}-${period}`}
                    progress={progress}
                  />

                </>

              )}

            </>

          )}

        </>

      )}

    </div>
  );
}


/* ========================================
   PANEL DESPLEGABLE
======================================== */

export default function ExerciseProgressChart({
  profileId,
}: ExerciseProgressChartProps) {

  const [expanded, setExpanded] =
    useState(false);

  return (
    <section className="home-card exercise-progress-section">

      <h2 className="rm-evolution-heading">

        <button
          type="button"
          className="rm-evolution-toggle"
          aria-expanded={expanded}
          aria-controls="rm-evolution-panel"
          onClick={() =>
            setExpanded(previous => !previous)
          }
        >

          <span className="rm-evolution-title">

            <TrendingUp size={23} />

            <span>Evolución de RM</span>

          </span>

          <ChevronDown
            size={22}
            className="rm-evolution-chevron"
          />

        </button>

      </h2>

      <div
        id="rm-evolution-panel"
        hidden={!expanded}
      >

        {expanded && (

          <RmEvolutionContent
            profileId={profileId}
          />

        )}

      </div>

    </section>
  );
}