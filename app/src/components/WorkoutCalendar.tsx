import { useEffect, useState } from 'react';

import { Link } from 'react-router';

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';

import { weekdays } from '../constants/weekdays';

import {
  getLocalDate,
  getWeekday,
} from '../utils/dateUtils';

import { getMonthlyWorkouts } from '../services/historyService';

import type { Workout } from '../models/Workout';

import './WorkoutCalendar.css';

interface WorkoutCalendarProps {
  profileId: string;
  today: string;
}

interface MonthResult {
  key: string;
  workouts: Workout[];
  error: string;
}

function getMonthStart(date: Date): Date {

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    12
  );
}

function formatMonth(date: Date): string {

  return new Intl.DateTimeFormat('es-CL', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatAccessibleDate(date: Date): string {

  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'full',
  }).format(date);
}

export default function WorkoutCalendar({
  profileId,
  today,
}: WorkoutCalendarProps) {

  const [visibleMonth, setVisibleMonth] = useState(
    () => getMonthStart(
      new Date(`${today}T12:00:00`)
    )
  );

  const [result, setResult] =
    useState<MonthResult | null>(null);

  const year = visibleMonth.getFullYear();

  const month = visibleMonth.getMonth();

  const monthKey = `${profileId}-${year}-${month}`;

  useEffect(() => {

    let active = true;

    async function loadWorkouts() {

      try {

        const workouts = await getMonthlyWorkouts(
          profileId,
          year,
          month + 1
        );

        if (active) {

          setResult({
            key: monthKey,
            workouts,
            error: '',
          });
        }

      } catch {

        if (active) {

          setResult({
            key: monthKey,
            workouts: [],
            error: 'No se pudo cargar el historial.',
          });
        }
      }
    }

    void loadWorkouts();

    return () => {
      active = false;
    };

  }, [profileId, year, month, monthKey]);

  const loading = result?.key !== monthKey;

  const error = loading
    ? ''
    : result?.error ?? '';

  const workouts = loading
    ? []
    : result?.workouts ?? [];

  const workoutsByDate = new Map(
    workouts.map(workout => [
      workout.date,
      workout,
    ])
  );

  const firstDay = new Date(
    year,
    month,
    1,
    12
  );

  const emptyCells = getWeekday(firstDay) - 1;

  const daysInMonth = new Date(
    year,
    month + 1,
    0,
    12
  ).getDate();

  const totalCells =
    Math.ceil(
      (emptyCells + daysInMonth) / 7
    ) * 7;

  const calendarCells = Array.from(
    { length: totalCells },
    (_, index) => {

      const day = index - emptyCells + 1;

      if (day < 1 || day > daysInMonth) {
        return null;
      }

      return new Date(
        year,
        month,
        day,
        12
      );
    }
  );

  const currentMonth = getMonthStart(
    new Date(`${today}T12:00:00`)
  );

  const isCurrentMonth =
    visibleMonth.getTime() >= currentMonth.getTime();

  function changeMonth(offset: number) {

    const target = new Date(
      year,
      month + offset,
      1,
      12
    );

    if (target > currentMonth) {
      return;
    }

    setVisibleMonth(target);
  }

  function goToCurrentMonth() {

    setVisibleMonth(currentMonth);
  }

  return (
    <section className="home-card workout-calendar">

      <div className="section-header">

        <h2>Calendario</h2>

        <CalendarDays size={22} />

      </div>

      <div className="calendar-month-navigation">

        <button
          type="button"
          className="calendar-navigation-button"
          aria-label="Mes anterior"
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft size={22} />
        </button>

        <strong>
          {formatMonth(visibleMonth)}
        </strong>

        <button
          type="button"
          className="calendar-navigation-button"
          aria-label="Mes siguiente"
          disabled={isCurrentMonth}
          onClick={() => changeMonth(1)}
        >
          <ChevronRight size={22} />
        </button>

      </div>

      <div className="calendar-grid">

        {weekdays.map(weekday => (

          <span
            key={weekday.value}
            className="calendar-weekday"
          >
            {weekday.shortLabel}
          </span>

        ))}

        {calendarCells.map((date, index) => {

          if (!date) {

            return (
              <span
                key={`empty-${index}`}
                className="calendar-empty-cell"
                aria-hidden="true"
              />
            );
          }

          const dateKey = getLocalDate(date);

          const workout = workoutsByDate.get(
            dateKey
          );

          const isToday = dateKey === today;

          const isFuture = dateKey > today;

          const isCompleted =
            workout?.status === 'COMPLETED';

          const isDraft =
            workout?.status === 'DRAFT';

          const status = isCompleted
            ? 'Entrenamiento finalizado'
            : isDraft
              ? 'Entrenamiento sin finalizar'
              : 'Sin entrenamiento';

          const className = [
            'calendar-day',

            isToday
              ? 'calendar-today'
              : '',

            isCompleted
              ? 'calendar-completed'
              : '',

            isDraft
              ? 'calendar-draft'
              : '',
          ].filter(Boolean).join(' ');

          if (isFuture) {

            return (
              <span
                key={dateKey}
                className={`${className} calendar-future`}
                aria-label={
                  `${formatAccessibleDate(date)}, fecha futura`
                }
              >
                {date.getDate()}
              </span>
            );
          }

          return (
            <Link
              key={dateKey}
              to={`/workout?date=${dateKey}`}
              className={className}
              aria-current={
                isToday ? 'date' : undefined
              }
              aria-label={
                `${formatAccessibleDate(date)}, ${
                  loading || error
                    ? 'Estado no disponible'
                    : status
                }`
              }
              title={
                loading || error
                  ? formatAccessibleDate(date)
                  : workout?.dayName ?? status
              }
            >

              <span>{date.getDate()}</span>

              {isCompleted && (
                <Check
                  size={11}
                  aria-hidden="true"
                />
              )}

              {isDraft && (
                <span
                  className="calendar-draft-dot"
                  aria-hidden="true"
                />
              )}

            </Link>
          );
        })}

      </div>

      {loading && (
        <p role="status">
          Cargando historial...
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="calendar-legend">

        <span>
          <i className="legend-dot legend-completed" />
          Finalizado
        </span>

        <span>
          <i className="legend-dot legend-draft" />
          Sin finalizar
        </span>

      </div>

      {!isCurrentMonth && (

        <button
          type="button"
          className="secondary-button full-width"
          onClick={goToCurrentMonth}
        >
          Volver al mes actual
        </button>

      )}

      <p className="calendar-help">
        Selecciona un día para consultar o registrar
        un entrenamiento.
      </p>

    </section>
  );
}