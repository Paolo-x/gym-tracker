import { Dumbbell, Minus } from 'lucide-react';

import { weekdays } from '../constants/weekdays';

import type {
  ScheduledWeekDay,
} from '../services/scheduleService';

interface WeeklyOverviewProps {
  week: ScheduledWeekDay[];
  currentDate: string;
}

export default function WeeklyOverview({
  week,
  currentDate,
}: WeeklyOverviewProps) {

  return (
    <section className="weekly-overview home-card">

      <h2>Esta semana</h2>

      <div className="week-grid">

        {week.map(day => {

          const weekday = weekdays.find(
            item => item.value === day.weekday
          );

          const isToday = day.date === currentDate;

          const hasTraining = day.training !== null;

          return (
            <div
              key={day.date}
              className={`week-day ${
                isToday ? 'current-day' : ''
              }`}
              aria-current={isToday ? 'date' : undefined}
              title={
                `${weekday?.label}: ${
                  day.training?.dayName ?? 'Descanso'
                }`
              }
            >

              <span className="week-day-label">
                {weekday?.shortLabel}
              </span>

              <div
                className={`week-day-icon ${
                  hasTraining ? 'training-day' : 'rest-day'
                }`}
              >
                {hasTraining
                  ? <Dumbbell size={17} />
                  : <Minus size={17} />}
              </div>

              <span className="week-day-number">
                {Number(day.date.slice(-2))}
              </span>

            </div>
          );
        })}

      </div>

      <div className="week-legend">
        <span>Morado: entrenamiento</span>
        <span>Gris: descanso</span>
      </div>

    </section>
  );
}