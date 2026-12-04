import { useEffect, useRef, useState } from 'react';

import { Link } from 'react-router';

import {
  Dumbbell,
  Moon,
  CalendarDays,
  ArrowRight,
} from 'lucide-react';

import WeeklyOverview from '../components/WeeklyOverview';

import { getTrainingPlan } from '../services/scheduleService';

import type {
  TrainingPlan,
} from '../services/scheduleService';

import type { Profile } from '../models/Profile';

interface HomePageProps {
  profile: Profile;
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

  const [plan, setPlan] =
    useState<TrainingPlan | null>(null);

  const [error, setError] = useState('');

  const nextTrainingRef = useRef<HTMLElement>(null);

  useEffect(() => {

    let active = true;

    async function loadPlan() {
      try {

        const result = await getTrainingPlan(profile);

        if (active) {
          setPlan(result);
          setError('');
        }

      } catch {
        if (active) {
          setError('No se pudo cargar la planificación.');
        }
      }
    }

    void loadPlan();

    return () => {
      active = false;
    };

  }, [profile]);

  const initial = profile.name
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <section className="home-page">

      <header className="home-header">

        <div>
          <h1>GymTracker</h1>
          <p className="home-brand">by Paolo</p>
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

      ) : !plan ? (

        <p>Cargando planificación...</p>

      ) : !plan.hasActiveRoutine ? (

        <article className="home-card">

          <Dumbbell size={30} />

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

      ) : (

        <>

          {plan.today ? (

            <article className="home-card today-training">

              <div className="home-card-icon">
                <Dumbbell size={26} />
              </div>

              <p>Hoy toca</p>

              <h2>{plan.today.dayName}</h2>

              <p className="training-date">
                {formatDate(plan.today.date)}
                {' · '}
                {plan.today.exerciseCount} ejercicios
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
                  {plan.next.exerciseCount} ejercicios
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

    </section>
  );
}