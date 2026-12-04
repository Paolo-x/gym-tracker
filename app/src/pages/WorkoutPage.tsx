import { useEffect, useState } from 'react';

import {
  Link,
  useSearchParams,
} from 'react-router';

import {
  Dumbbell,
  ArrowLeft,
  CalendarDays,
} from 'lucide-react';

import WorkoutEditor from '../components/WorkoutEditor';

import {
  getWorkoutByDate,
  startWorkout,
} from '../services/workoutService';

import { getRoutineDetails } from '../services/routineService';

import {
  getLocalDate,
  getWeekday,
} from '../utils/dateUtils';

import type { Profile } from '../models/Profile';
import type { WorkoutDetails } from '../types/WorkoutDetails';
import type { RoutineDetails } from '../types/RoutineDetails';

import './WorkoutPage.css';

interface WorkoutPageProps {
  profile: Profile;
}

interface WorkoutContentProps {
  profile: Profile;
  date: string;
  requestedDayId: string | null;
}

function isValidDate(date: string): boolean {

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T12:00:00`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    getLocalDate(parsed) === date &&
    date <= getLocalDate()
  );
}

function formatDate(date: string): string {

  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'full',
  }).format(new Date(`${date}T12:00:00`));
}

export default function WorkoutPage({
  profile,
}: WorkoutPageProps) {

  const [searchParams] = useSearchParams();

  const date =
    searchParams.get('date') ?? getLocalDate();

  const requestedDayId =
    searchParams.get('dayId');

  if (!isValidDate(date)) {

    return (
      <section className="workout-page">

        <h1>Entrenar</h1>

        <p className="form-error" role="alert">
          La fecha seleccionada no es válida
          o corresponde a un día futuro.
        </p>

        <Link
          to="/"
          className="secondary-button full-width"
        >
          Volver a Inicio
        </Link>

      </section>
    );
  }

  return (
    <WorkoutContent
      key={
        `${profile.id}-${profile.activeRoutineId}-${date}-${requestedDayId}`
      }
      profile={profile}
      date={date}
      requestedDayId={requestedDayId}
    />
  );
}

function WorkoutContent({
  profile,
  date,
  requestedDayId,
}: WorkoutContentProps) {

  const {
    id: profileId,
    activeRoutineId,
  } = profile;

  const isToday = date === getLocalDate();

  const [routine, setRoutine] =
    useState<RoutineDetails | null>(null);

  const [workout, setWorkout] =
    useState<WorkoutDetails | null>(null);

  const [selectedDayId, setSelectedDayId] =
    useState('');

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const [reloadVersion, setReloadVersion] =
    useState(0);

  useEffect(() => {

    let active = true;

    async function loadData() {

      try {

        const existingWorkout = await getWorkoutByDate(
          profileId,
          date
        );

        if (existingWorkout) {

          if (active) {
            setWorkout(existingWorkout);
            setError('');
          }

          return;
        }

        if (!activeRoutineId) {

          if (active) {
            setRoutine(null);
            setWorkout(null);
            setError('');
          }

          return;
        }

        const details = await getRoutineDetails(
          profileId,
          activeRoutineId
        );

        const scheduledDayId =
          details.weeklySchedule.find(
            item =>
              item.weekday === getWeekday(
                new Date(`${date}T12:00:00`)
              )
          )?.routineDayId;

        const requestedDay = details.days.find(
          day => day.id === requestedDayId
        );

        const scheduledDay = details.days.find(
          day => day.id === scheduledDayId
        );

        const selectedDay =
          requestedDay ??
          scheduledDay ??
          details.days[0];

        if (active) {

          setRoutine(details);
          setWorkout(null);

          setSelectedDayId(
            selectedDay?.id ?? ''
          );

          setError('');
        }

      } catch {

        if (active) {

          setError(
            'No se pudo cargar el entrenamiento.'
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };

  }, [
    profileId,
    activeRoutineId,
    requestedDayId,
    date,
    reloadVersion,
  ]);

  async function handleStart() {

    if (!selectedDayId || starting) {
      return;
    }

    setStarting(true);
    setError('');

    try {

      const result = await startWorkout(
        profileId,
        selectedDayId,
        date
      );

      setWorkout(result);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar el entrenamiento.'
      );

    } finally {

      setStarting(false);
    }
  }

  function handleWorkoutDeleted() {

    setLoading(true);
    setWorkout(null);
    setRoutine(null);
    setSelectedDayId('');
    setError('');

    setReloadVersion(
      previous => previous + 1
    );
  }

  const selectedDay = routine?.days.find(
    day => day.id === selectedDayId
  );

  const exerciseCount = routine?.exercises.filter(
    exercise =>
      exercise.routineDayId === selectedDayId
  ).length ?? 0;

  return (
    <section className="workout-page">

      <div className="section-header">

        <h1>
          {isToday ? 'Entrenar' : 'Historial'}
        </h1>

        {!isToday && (

          <Link
            to="/"
            className="secondary-button"
            aria-label="Volver al calendario de Inicio"
          >
            <ArrowLeft size={18} />
          </Link>

        )}

      </div>

      <article className="home-card">

        <CalendarDays size={22} />

        <p className="training-date">
          {isToday ? 'Hoy · ' : ''}
          {formatDate(date)}
        </p>

        {!isToday && !workout && !loading && (
          <p>
            Puedes registrar un entrenamiento
            para esta fecha.
          </p>
        )}

      </article>

      {loading ? (

        <p>Cargando entrenamiento...</p>

      ) : workout ? (

        <WorkoutEditor
          key={workout.workout.id}
          profileId={profileId}
          initialDetails={workout}
          onDeleted={handleWorkoutDeleted}
        />

      ) : (

        <>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {!routine ? (

            !error && (

              <article className="home-card">

                <Dumbbell size={30} />

                <h2>No tienes una rutina activa</h2>

                <p>
                  Configura una rutina para comenzar
                  a registrar tus entrenamientos.
                </p>

                <Link
                  to="/routines"
                  className="primary-button full-width"
                >
                  Configurar rutina
                </Link>

              </article>

            )

          ) : (

            <>

              <h2 className="workout-routine-name">
                {routine.routine.name}
              </h2>

              {!isToday && (
                <p>
                  Selecciona el día de la rutina
                  que realizaste en esa fecha.
                </p>
              )}

              <div className="workout-day-tabs">

                {routine.days.map(day => (

                  <button
                    key={day.id}
                    type="button"
                    disabled={starting}
                    className={`routine-tab ${
                      selectedDayId === day.id
                        ? 'selected'
                        : ''
                    }`}
                    onClick={() =>
                      setSelectedDayId(day.id)
                    }
                  >
                    {day.name}
                  </button>

                ))}

              </div>

              {selectedDay && (

                <article className="home-card">

                  <h2>{selectedDay.name}</h2>

                  <p>
                    {exerciseCount}{' '}
                    {exerciseCount === 1
                      ? 'ejercicio'
                      : 'ejercicios'}
                  </p>

                  <button
                    type="button"
                    className="primary-button full-width"
                    disabled={
                      starting || exerciseCount === 0
                    }
                    onClick={() => void handleStart()}
                  >
                    <Dumbbell size={20} />

                    {starting
                      ? 'Cargando...'
                      : isToday
                        ? 'Empezar entrenamiento'
                        : 'Registrar entrenamiento'}

                  </button>

                </article>

              )}

            </>

          )}

        </>

      )}

    </section>
  );
}