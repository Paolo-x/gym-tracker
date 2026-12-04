import { useState } from 'react';

import {
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';

import WorkoutSetRow from './WorkoutSetRow';

import type { WorkoutSet } from '../models/WorkoutSet';
import type { DraftSetValues } from '../types/WorkoutDetails';

import type {
  PreviousExercisePerformance,
} from '../types/PreviousExercisePerformance';

interface WorkoutExerciseCardProps {
  exerciseName: string;
  sets: WorkoutSet[];
  previous?: PreviousExercisePerformance;
  initiallyExpanded: boolean;
  readOnly: boolean;
  busy: boolean;

  onSetChange: (
    setId: string,
    changes: Partial<DraftSetValues>
  ) => void;

  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
}

function formatPreviousDate(date: string): string {

  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${date}T12:00:00`));
}

export default function WorkoutExerciseCard({
  exerciseName,
  sets,
  previous,
  initiallyExpanded,
  readOnly,
  busy,
  onSetChange,
  onAddSet,
  onRemoveSet,
}: WorkoutExerciseCardProps) {

  const [expanded, setExpanded] = useState(
    initiallyExpanded
  );

  const [showDetails, setShowDetails] =
    useState(false);

  const completedCount = sets.filter(
    set => set.completed
  ).length;

  const loadType = sets[0]?.exerciseLoadType;

  return (
    <article className="workout-exercise-card">

      <button
        type="button"
        className="workout-exercise-header"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded(previous => !previous)
        }
      >

        <div>
          <h2>{exerciseName}</h2>

          <span className="exercise-completion">
            {completedCount} de {sets.length} series
          </span>
        </div>

        {expanded
          ? <ChevronUp size={22} />
          : <ChevronDown size={22} />}

      </button>

      {expanded && (

        <div className="workout-exercise-content">

          {previous ? (

            <div className="previous-performance">

              <p>
                Último entrenamiento:
                {' '}
                {formatPreviousDate(previous.date)}
              </p>

              <div className="previous-marks">

                {previous.sets.map(set => (
                  <span key={set.id}>

                    {set.exerciseLoadType === 'BODYWEIGHT'
                      ? `${set.reps} reps`
                      : `${set.weightKg} kg × ${set.reps}`}

                    {set.pause ? ' (pausa)' : ''}

                  </span>
                ))}

              </div>

            </div>

          ) : (

            <p className="previous-performance">
              Sin marcas anteriores disponibles.
            </p>

          )}

          <div className="workout-set-grid set-table-header">

            <span>Serie</span>

            <span>
              {loadType === 'WEIGHTED'
                ? 'Lastre'
                : 'Peso'}
            </span>

            <span>Reps</span>
            <span>Hecho</span>
            <span></span>

          </div>

          {sets.map(set => (

            <WorkoutSetRow
              key={set.id}
              set={set}
              showDetails={showDetails}
              readOnly={readOnly}
              canRemove={sets.length > 1 && !busy}
              onChange={changes =>
                onSetChange(set.id, changes)
              }
              onRemove={() =>
                onRemoveSet(set.id)
              }
            />

          ))}

          <button
            type="button"
            className="workout-details-toggle"
            aria-expanded={showDetails}
            onClick={() =>
              setShowDetails(previous => !previous)
            }
          >
            {showDetails
              ? 'Ocultar detalles opcionales'
              : 'Mostrar detalles opcionales'}
          </button>

          {!readOnly && (

            <button
              type="button"
              className="secondary-button full-width"
              disabled={busy}
              onClick={onAddSet}
            >
              <Plus size={18} />
              Agregar serie
            </button>

          )}

        </div>

      )}

    </article>
  );
}