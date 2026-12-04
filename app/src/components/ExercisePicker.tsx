import { useState } from 'react';

import {
  Plus,
  Check,
  Search,
} from 'lucide-react';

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

  const [showForm, setShowForm] =
    useState(false);

  const filteredExercises = exercises.filter(
    exercise =>
      exercise.name.toLowerCase().includes(
        query.trim().toLowerCase()
      )
  );

  function handleCreated(exercise: Exercise) {

    onExerciseCreated(exercise);

    onSelect(exercise);

    setShowForm(false);
    setQuery('');
  }

  return (
    <section className="exercise-picker inline-exercise-picker">

      <div className="exercise-picker-heading">

        <h2>Agregar ejercicios</h2>

        <span>
          {selectedIds.length} seleccionados
        </span>

      </div>

      {showForm ? (

        <CreateExerciseForm
          muscleGroups={muscleGroups}
          onCreated={handleCreated}
          onCancel={() => setShowForm(false)}
        />

      ) : (

        <>

          <div className="exercise-search">

            <Search size={19} />

            <input
              type="search"
              aria-label="Buscar ejercicio"
              placeholder="Buscar ejercicio..."
              value={query}
              onChange={event =>
                setQuery(event.target.value)
              }
            />

          </div>

          <div className="exercise-list inline-exercise-list">

            {filteredExercises.map(exercise => {

              const selected = selectedIds.includes(
                exercise.id
              );

              return (
                <button
                  key={exercise.id}
                  type="button"
                  className={`exercise-picker-option ${
                    selected ? 'exercise-option-selected' : ''
                  }`}
                  disabled={selected}
                  onClick={() => onSelect(exercise)}
                >

                  <span>{exercise.name}</span>

                  {selected
                    ? <Check size={19} />
                    : <Plus size={19} />}

                </button>
              );
            })}

          </div>

          {filteredExercises.length === 0 && (

            <p>
              No se encontraron ejercicios.
            </p>

          )}

          <button
            type="button"
            className="secondary-button full-width"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} />
            Crear ejercicio
          </button>

          <button
            type="button"
            className="secondary-button full-width"
            onClick={onClose}
          >
            <Check size={18} />
            Listo, volver al día
          </button>

        </>

      )}

    </section>
  );
}