import { useState } from 'react';

import CreateExerciseForm from './CreateExerciseForm';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';

interface ExercisePickerProps {
  exercises: Exercise[];
  muscleGroups: MuscleGroup[];
  selectedIds: string[];
  onSelect: (exercise: Exercise) => void;
  onExerciseCreated: (exercise: Exercise) => void;
  onClose: () => void;
}

export default function ExercisePicker({
  exercises,
  muscleGroups,
  selectedIds,
  onSelect,
  onExerciseCreated,
  onClose,
}: ExercisePickerProps) {

  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const filteredExercises = exercises.filter(exercise =>
    exercise.name.toLowerCase().includes(
      query.trim().toLowerCase()
    )
  );

  function handleCreated(exercise: Exercise) {
    onExerciseCreated(exercise);
    onSelect(exercise);
  }

  return (
    <section className="exercise-picker">

      <h2>Agregar ejercicio</h2>

      {showForm ? (
        <CreateExerciseForm
          muscleGroups={muscleGroups}
          onCreated={handleCreated}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <>
          <div className="exercise-search">
            <input
              type="search"
              aria-label="Buscar ejercicio"
              placeholder="Buscar ejercicio..."
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </div>

          <div className="exercise-list">
            {filteredExercises.map(exercise => (
              <button
                key={exercise.id}
                type="button"
                className="secondary-button"
                disabled={selectedIds.includes(exercise.id)}
                onClick={() => onSelect(exercise)}
              >
                {exercise.name}

                {selectedIds.includes(exercise.id)
                  ? ' — Agregado'
                  : ''}
              </button>
            ))}
          </div>

          {filteredExercises.length === 0 && (
            <p>No se encontraron ejercicios.</p>
          )}

          <button
            type="button"
            className="primary-button full-width"
            onClick={() => setShowForm(true)}
          >
            + Crear ejercicio
          </button>
        </>
      )}

      <button
        type="button"
        className="secondary-button full-width"
        onClick={onClose}
      >
        Volver a la rutina
      </button>

    </section>
  );
}