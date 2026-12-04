import { useState } from 'react';

import ExercisePicker from './ExercisePicker';

import { weekdays } from '../constants/weekdays';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';

import type {
  RoutineDayInput,
  SaveRoutineInput,
} from '../services/routineService';

interface RoutineEditorProps {
  draft: SaveRoutineInput;
  exercises: Exercise[];
  muscleGroups: MuscleGroup[];
  busy: boolean;
  onChange: (draft: SaveRoutineInput) => void;
  onExerciseCreated: (exercise: Exercise) => void;
  onSave: () => void;
  onArchive: () => void;
}

export default function RoutineEditor({
  draft,
  exercises,
  muscleGroups,
  busy,
  onChange,
  onExerciseCreated,
  onSave,
  onArchive,
}: RoutineEditorProps) {

  const [pickerDayId, setPickerDayId] =
    useState<string | null>(null);

  function updateDay(
    dayId: string,
    changes: Partial<Pick<RoutineDayInput, 'name' | 'exerciseIds'>>
  ) {
    onChange({
      ...draft,
      days: draft.days.map(day =>
        day.id === dayId
          ? { ...day, ...changes }
          : day
      ),
    });
  }

  function addDay() {
    const newDay: RoutineDayInput = {
      id: crypto.randomUUID(),
      name: `Día ${draft.days.length + 1}`,
      exerciseIds: [],
    };

    onChange({
      ...draft,
      days: [...draft.days, newDay],
    });
  }

  function removeDay() {
    if (draft.days.length <= 1) {
      return;
    }

    const lastDay = draft.days[draft.days.length - 1];

    if (!lastDay) {
      return;
    }

    const weeklySchedule = {
      ...draft.weeklySchedule,
    };

    for (const weekday of weekdays) {
      if (weeklySchedule[weekday.value] === lastDay.id) {
        weeklySchedule[weekday.value] = null;
      }
    }

    onChange({
      ...draft,
      days: draft.days.slice(0, -1),
      weeklySchedule,
    });
  }

  function addExercise(dayId: string, exerciseId: string) {
    const day = draft.days.find(item => item.id === dayId);

    if (!day || day.exerciseIds.includes(exerciseId)) {
      return;
    }

    updateDay(dayId, {
      exerciseIds: [...day.exerciseIds, exerciseId],
    });

    setPickerDayId(null);
  }

  function removeExercise(dayId: string, exerciseId: string) {
    const day = draft.days.find(item => item.id === dayId);

    if (!day) {
      return;
    }

    updateDay(dayId, {
      exerciseIds: day.exerciseIds.filter(
        id => id !== exerciseId
      ),
    });
  }

  function moveExercise(
    dayId: string,
    index: number,
    direction: -1 | 1
  ) {
    const day = draft.days.find(item => item.id === dayId);

    if (!day) {
      return;
    }

    const exerciseIds = [...day.exerciseIds];
    const targetIndex = index + direction;

    const current = exerciseIds[index];
    const target = exerciseIds[targetIndex];

    if (!current || !target) {
      return;
    }

    exerciseIds[index] = target;
    exerciseIds[targetIndex] = current;

    updateDay(dayId, { exerciseIds });
  }

  const pickerDay = draft.days.find(
    day => day.id === pickerDayId
  );

  if (pickerDay) {
    return (
      <ExercisePicker
        exercises={exercises}
        muscleGroups={muscleGroups}
        selectedIds={pickerDay.exerciseIds}
        onSelect={exercise =>
          addExercise(pickerDay.id, exercise.id)
        }
        onExerciseCreated={onExerciseCreated}
        onClose={() => setPickerDayId(null)}
      />
    );
  }

  return (
    <fieldset
      className="routine-editor"
      disabled={busy}
    >
      <label htmlFor="routine-name">
        Nombre de la rutina
      </label>

      <input
        id="routine-name"
        type="text"
        placeholder="Ej. Torso-Pierna"
        value={draft.name}
        onChange={event =>
          onChange({
            ...draft,
            name: event.target.value,
          })
        }
      />

      <div className="section-header">
        <h2>Días de entrenamiento</h2>

        <div className="day-counter">

          <button
            type="button"
            className="secondary-button"
            aria-label="Quitar último día"
            onClick={removeDay}
            disabled={draft.days.length <= 1}
          >
            −
          </button>

          <strong>{draft.days.length}</strong>

          <button
            type="button"
            className="secondary-button"
            aria-label="Agregar día"
            onClick={addDay}
          >
            +
          </button>

        </div>
      </div>

      {draft.days.map((day, dayIndex) => (

        <article
          className="routine-day-card"
          key={day.id}
        >
          <label htmlFor={`day-${day.id}`}>
            Día {dayIndex + 1}
          </label>

          <input
            id={`day-${day.id}`}
            type="text"
            value={day.name}
            onChange={event =>
              updateDay(day.id, {
                name: event.target.value,
              })
            }
          />

          {day.exerciseIds.length === 0 && (
            <p>Todavía no hay ejercicios.</p>
          )}

          <div className="routine-exercises">

            {day.exerciseIds.map((exerciseId, index) => {

              const exercise = exercises.find(
                item => item.id === exerciseId
              );

              return (
                <div
                  key={exerciseId}
                  className="routine-exercise-row"
                >
                  <span>
                    {index + 1}. {exercise?.name ?? 'Ejercicio no disponible'}
                  </span>

                  <div className="exercise-actions">

                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Subir ejercicio"
                      disabled={index === 0}
                      onClick={() =>
                        moveExercise(day.id, index, -1)
                      }
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Bajar ejercicio"
                      disabled={index === day.exerciseIds.length - 1}
                      onClick={() =>
                        moveExercise(day.id, index, 1)
                      }
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      className="icon-button danger-button"
                      aria-label="Quitar ejercicio"
                      onClick={() =>
                        removeExercise(day.id, exerciseId)
                      }
                    >
                      ×
                    </button>

                  </div>
                </div>
              );
            })}

          </div>

          <button
            type="button"
            className="secondary-button full-width"
            onClick={() => setPickerDayId(day.id)}
          >
            + Agregar ejercicios
          </button>

        </article>
      ))}

      <h2>Planificación semanal</h2>

      <div className="weekly-schedule">

        {weekdays.map(weekday => (
          <div
            className="schedule-row"
            key={weekday.value}
          >
            <label htmlFor={`weekday-${weekday.value}`}>
              {weekday.label}
            </label>

            <select
              id={`weekday-${weekday.value}`}
              value={draft.weeklySchedule[weekday.value] ?? ''}
              onChange={event =>
                onChange({
                  ...draft,
                  weeklySchedule: {
                    ...draft.weeklySchedule,
                    [weekday.value]: event.target.value || null,
                  },
                })
              }
            >
              <option value="">Descanso</option>

              {draft.days.map(day => (
                <option key={day.id} value={day.id}>
                  {day.name || 'Día sin nombre'}
                </option>
              ))}
            </select>

          </div>
        ))}

      </div>

      <button
        type="button"
        className="primary-button full-width"
        onClick={onSave}
      >
        {busy ? 'Guardando...' : 'Guardar rutina'}
      </button>

      {draft.id && (
        <button
          type="button"
          className="secondary-button danger-button full-width"
          onClick={onArchive}
        >
          Eliminar rutina
        </button>
      )}

    </fieldset>
  );
}