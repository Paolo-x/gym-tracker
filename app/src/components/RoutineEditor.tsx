import { useState } from 'react';

import {
  ChevronDown,
  ChevronUp,
  Plus,
  Check,
} from 'lucide-react';

import ExercisePicker from './ExercisePicker';
import SortableExerciseList from './SortableExerciseList';

import { weekdays } from '../constants/weekdays';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';

import type {
  RoutineDayInput,
  SaveRoutineInput,
} from '../services/routineService';

import './RoutineEditor.css';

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

  const [expandedDayId, setExpandedDayId] =
    useState<string | null>(null);

  const [pickerDayId, setPickerDayId] =
    useState<string | null>(null);

  function toggleDay(dayId: string) {

    setPickerDayId(null);

    setExpandedDayId(previous =>
      previous === dayId ? null : dayId
    );
  }

  function confirmDay() {

    setExpandedDayId(null);
    setPickerDayId(null);
  }

  function updateDay(
    dayId: string,
    changes: Partial<
      Pick<RoutineDayInput, 'name' | 'exerciseIds'>
    >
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

    setPickerDayId(null);
    setExpandedDayId(newDay.id);
  }

  function removeDay() {

    if (draft.days.length <= 1) {
      return;
    }

    const lastDay = draft.days[draft.days.length - 1];

    if (!lastDay) {
      return;
    }

    if (lastDay.exerciseIds.length > 0) {

      const confirmed = window.confirm(
        `¿Eliminar "${lastDay.name}" de la rutina?`
      );

      if (!confirmed) {
        return;
      }
    }

    const weeklySchedule = {
      ...draft.weeklySchedule,
    };

    for (const weekday of weekdays) {

      if (
        weeklySchedule[weekday.value] === lastDay.id
      ) {
        weeklySchedule[weekday.value] = null;
      }
    }

    onChange({
      ...draft,
      days: draft.days.slice(0, -1),
      weeklySchedule,
    });

    if (expandedDayId === lastDay.id) {
      setExpandedDayId(null);
    }

    if (pickerDayId === lastDay.id) {
      setPickerDayId(null);
    }
  }

  function addExercise(
    dayId: string,
    exerciseId: string
  ) {

    const day = draft.days.find(
      item => item.id === dayId
    );

    if (!day || day.exerciseIds.includes(exerciseId)) {
      return;
    }

    updateDay(dayId, {
      exerciseIds: [
        ...day.exerciseIds,
        exerciseId,
      ],
    });
  }

  function removeExercise(
    dayId: string,
    exerciseId: string
  ) {

    const day = draft.days.find(
      item => item.id === dayId
    );

    if (!day) {
      return;
    }

    updateDay(dayId, {
      exerciseIds: day.exerciseIds.filter(
        id => id !== exerciseId
      ),
    });
  }

  function getExerciseName(exerciseId: string): string {

    return exercises.find(
      exercise => exercise.id === exerciseId
    )?.name ?? 'Ejercicio no disponible';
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

      {draft.days.map((day, dayIndex) => {

        const expanded = expandedDayId === day.id;

        const previewExercises =
          day.exerciseIds.slice(0, 3);

        const remainingExercises = Math.max(
          0,
          day.exerciseIds.length - 3
        );

        return (
          <article
            key={day.id}
            className={`routine-day-card ${
              expanded ? 'routine-day-expanded' : ''
            }`}
          >

            <button
              type="button"
              className="routine-day-toggle"
              aria-expanded={expanded}
              aria-controls={`day-content-${day.id}`}
              onClick={() => toggleDay(day.id)}
            >

              <span className="routine-day-heading">

                <span className="routine-day-position">
                  Día {dayIndex + 1}
                </span>

                <strong>
                  {day.name || 'Día sin nombre'}
                </strong>

                <span className="routine-day-count">
                  {day.exerciseIds.length}{' '}
                  {day.exerciseIds.length === 1
                    ? 'ejercicio'
                    : 'ejercicios'}
                </span>

              </span>

              {expanded
                ? <ChevronUp size={22} />
                : <ChevronDown size={22} />}

            </button>

            <div id={`day-content-${day.id}`}>

              {!expanded ? (

                <button
                  type="button"
                  className="routine-day-preview"
                  onClick={() => toggleDay(day.id)}
                  aria-label={`Editar ${day.name}`}
                >

                  {previewExercises.length === 0 ? (

                    <span className="routine-empty-day">
                      Pulsa para agregar ejercicios
                    </span>

                  ) : (

                    previewExercises.map(exerciseId => (

                      <span
                        className="routine-preview-exercise"
                        key={exerciseId}
                      >
                        {getExerciseName(exerciseId)}
                      </span>

                    ))

                  )}

                  {remainingExercises > 0 && (

                    <span className="routine-more-exercises">
                      + {remainingExercises}{' '}
                      {remainingExercises === 1
                        ? 'ejercicio más'
                        : 'ejercicios más'}
                    </span>

                  )}

                </button>

              ) : (

                <div className="routine-day-content">

                  <label htmlFor={`day-${day.id}`}>
                    Nombre del día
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

                  <SortableExerciseList
                    exerciseIds={day.exerciseIds}
                    exercises={exercises}
                    onReorder={exerciseIds =>
                      updateDay(day.id, { exerciseIds })
                    }
                    onRemove={exerciseId =>
                      removeExercise(day.id, exerciseId)
                    }
                  />

                  {pickerDayId === day.id ? (

                    <ExercisePicker
                      key={day.id}
                      exercises={exercises}
                      muscleGroups={muscleGroups}
                      selectedIds={day.exerciseIds}
                      onSelect={exercise =>
                        addExercise(day.id, exercise.id)
                      }
                      onExerciseCreated={onExerciseCreated}
                      onClose={() => setPickerDayId(null)}
                    />

                  ) : (

                    <button
                      type="button"
                      className="secondary-button full-width"
                      onClick={() =>
                        setPickerDayId(day.id)
                      }
                    >
                      <Plus size={18} />
                      Agregar ejercicios
                    </button>

                  )}

                  <button
                    type="button"
                    className="primary-button full-width"
                    onClick={confirmDay}
                  >
                    <Check size={18} />
                    Confirmar ejercicios
                  </button>

                </div>

              )}

            </div>

          </article>
        );
      })}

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
              value={
                draft.weeklySchedule[weekday.value] ?? ''
              }
              onChange={event =>
                onChange({
                  ...draft,

                  weeklySchedule: {
                    ...draft.weeklySchedule,

                    [weekday.value]:
                      event.target.value || null,
                  },
                })
              }
            >

              <option value="">Descanso</option>

              {draft.days.map(day => (

                <option
                  key={day.id}
                  value={day.id}
                >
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