import { useEffect, useRef, useState } from 'react';

import { Link } from 'react-router';

import {
  Dumbbell,
  Moon,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  PlayCircle,
} from 'lucide-react';

import WeeklyOverview from '../components/WeeklyOverview';
import WorkoutCalendar from '../components/WorkoutCalendar';

import { getTrainingPlan } from '../services/scheduleService';
import { getWorkoutByDate } from '../services/workoutService';

import { getLocalDate } from '../utils/dateUtils';

import type { TrainingPlan } from '../services/scheduleService';
import type { WorkoutDetails } from '../types/WorkoutDetails';
import type { Profile } from '../models/Profile';

interface HomePageProps {
  profile: Profile;
}

interface HomeData {
  plan: TrainingPlan;
  workout: WorkoutDetails | undefined;
}

function formatDate(date: string): string {

  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${date}T12:00:00`));
}

export default function HomePage({
  profile,
}: HomePageProps) {

  const [date, setDate] = useState(
    () => getLocalDate()
  );

  const [data, setData] =
    useState<HomeData | null>(null);

  const [error, setError] = useState('');

  const nextTrainingRef =
    useRef<HTMLElement>(null);

  useEffect(() => {

    function refreshDate() {
      setDate(getLocalDate());
    }

    const interval = window.setInterval(
      refreshDate,
      30000
    );

    window.addEventListener(
      'focus',
      refreshDate
    );

    document.addEventListener(
      'visibilitychange',
      refreshDate
    );

    return () => {

      window.clearInterval(interval);

      window.removeEventListener(
        'focus',
        refreshDate
      );

      document.removeEventListener(
        'visibilitychange',
        refreshDate
      );
    };

  }, []);

  useEffect(() => {

    let active = true;

    async function loadHomeData() {

      try {

        const [plan, workout] = await Promise.all([

          getTrainingPlan(
            profile,
            new Date(`${date}T12:00:00`)
          ),

          getWorkoutByDate(
            profile.id,
            date
          ),

        ]);

        if (active) {

          setData({
            plan,
            workout,
          });

          setError('');
        }

      } catch {

        if (active) {

          setError(
            'No se pudo cargar la información de Inicio.'
          );
        }
      }
    }

    void loadHomeData();

    return () => {
      active = false;
    };

  }, [profile, date]);

  const initial = profile.name
    .trim()
    .charAt(0)
    .toUpperCase();

  const plan = data?.plan;

  const workout = data?.workout;

  const completedSets = workout?.sets.filter(
    set => set.completed
  ).length ?? 0;

  const totalSets = workout?.sets.length ?? 0;

  const completedExercises = new Set(
    workout?.sets
      .filter(set => set.completed)
      .map(set => set.exerciseId) ?? []
  ).size;

  const totalExercises = new Set(
    workout?.sets.map(
      set => set.exerciseId
    ) ?? []
  ).size;

  return (
    <section className="home-page">

      <header className="home-header">

        <div>

          <h1>GymTracker</h1>

          <p className="home-brand">
            by Paolo
          </p>

        </div>

        <div
          className="profile-avatar"
          title={profile.name}
        >
          {initial}
        </div>

      </header>

      <div className="home-greeting">

        <p>Bienvenido,</p>

        <h2>{profile.name}</h2>

      </div>

      {error ? (

        <p className="form-error" role="alert">
          {error}
        </p>

      ) : !plan || plan.date !== date ? (

        <p>Cargando información...</p>

      ) : (

        <>

          {workout?.workout.status === 'COMPLETED' ? (

            <article className="home-card today-training">

              <div className="home-card-icon">
                <CheckCircle2 size={28} />
              </div>

              <p>Entrenamiento completado</p>

              <h2>{workout.workout.dayName}</h2>

              <p>

                {completedExercises}{' '}

                {completedExercises === 1
                  ? 'ejercicio realizado'
                  : 'ejercicios realizados'}

                {' · '}

                {completedSets}{' '}

                {completedSets === 1
                  ? 'serie'
                  : 'series'}

              </p>

              <Link
                to="/workout"
                className="secondary-button full-width"
              >
                Ver entrenamiento
                <ArrowRight size={18} />
              </Link>

            </article>

          ) : workout?.workout.status === 'DRAFT' ? (

            <article className="home-card today-training">

              <div className="home-card-icon">
                <PlayCircle size={28} />
              </div>

              <p>Entrenamiento en curso</p>

              <h2>{workout.workout.dayName}</h2>

              <p>
                {totalExercises}{' '}
                {totalExercises === 1
                  ? 'ejercicio'
                  : 'ejercicios'}
              </p>

              <p>
                {completedSets} de {totalSets}
                {' series completadas'}
              </p>

              <progress
                value={completedSets}
                max={Math.max(totalSets, 1)}
                aria-label="Progreso del entrenamiento"
                style={{
                  width: '100%',
                  accentColor: '#a78bfa',
                  marginBottom: '16px',
                }}
              />

              <Link
                to="/workout"
                className="primary-button full-width"
              >
                Continuar entrenamiento
                <ArrowRight size={18} />
              </Link>

            </article>

          ) : !plan.hasActiveRoutine ? (

            <article className="home-card">

              <div className="home-card-icon">
                <Dumbbell size={28} />
              </div>

              <h2>Comienza a entrenar</h2>

              <p>
                Configura una rutina para organizar
                tus entrenamientos.
              </p>

              <Link
                to="/routines"
                className="primary-button full-width"
              >
                Configurar rutina
                <ArrowRight size={18} />
              </Link>

            </article>

          ) : plan.today ? (

            <article className="home-card today-training">

              <div className="home-card-icon">
                <Dumbbell size={26} />
              </div>

              <p>Hoy toca</p>

              <h2>{plan.today.dayName}</h2>

              <p className="training-date">

                {formatDate(plan.today.date)}

                {' · '}

                {plan.today.exerciseCount}{' '}

                {plan.today.exerciseCount === 1
                  ? 'ejercicio'
                  : 'ejercicios'}

              </p>

              <Link
                to={`/workout?dayId=${encodeURIComponent(
                  plan.today.routineDayId
                )}`}
                className="primary-button full-width"
              >
                Empezar entrenamiento
                <ArrowRight size={18} />
              </Link>

            </article>

          ) : (

            <article className="home-card today-rest">

              <div className="home-card-icon">
                <Moon size={26} />
              </div>

              <h2>Hoy toca recuperar</h2>

              <p>Día de descanso</p>

              <p>
                Descansa y prepárate para
                tu próximo entrenamiento.
              </p>

              {plan.next && (

                <button
                  type="button"
                  className="secondary-button full-width"
                  onClick={() =>
                    nextTrainingRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                    })
                  }
                >
                  Ver próximo entrenamiento
                </button>

              )}

              <Link
                to="/workout"
                className="secondary-button full-width"
              >
                Entrenar igualmente
              </Link>

            </article>

          )}

          {plan.hasActiveRoutine && (

            <>

              <WeeklyOverview
                week={plan.week}
                currentDate={plan.date}
              />

              <section
                ref={nextTrainingRef}
                className="home-card next-training"
              >

                <div className="section-header">

                  <h2>Próximo entreno</h2>

                  <CalendarDays size={22} />

                </div>

                {plan.next ? (

                  <>

                    <h3>{plan.next.dayName}</h3>

                    <p className="training-date">
                      {formatDate(plan.next.date)}
                    </p>

                    <p>
                      {plan.next.exerciseCount}{' '}

                      {plan.next.exerciseCount === 1
                        ? 'ejercicio'
                        : 'ejercicios'}
                    </p>

                  </>

                ) : (

                  <p>
                    No tienes entrenamientos programados
                    para los próximos días.
                  </p>

                )}

              </section>

            </>

          )}

        </>

      )}

      <WorkoutCalendar
        profileId={profile.id}
        today={date}
      />

    </section>
  );
}