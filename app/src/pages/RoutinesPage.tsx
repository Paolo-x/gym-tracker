import { useEffect, useState } from 'react';

import { Plus, Search } from 'lucide-react';

import CreateExerciseForm from '../components/CreateExerciseForm';

import {
  searchExercises,
  getMuscleGroups,
} from '../services/exerciseService';

import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';

export default function RoutinesPage() {

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);

  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const [error, setError] = useState('');
  const [musclesReady, setMusclesReady] = useState(false);

  useEffect(() => {

    let active = true;

    async function loadMuscles() {
      try {
        const results = await getMuscleGroups();

        if (active) {
          setMuscleGroups(results);
          setMusclesReady(true);
        }

      } catch {
        if (active) {
          setError('No se pudieron cargar los grupos musculares.');
        }
      }
    }

    void loadMuscles();

    return () => {
      active = false;
    };

  }, []);

  useEffect(() => {

    let active = true;

    async function loadExercises() {
      try {
        const results = await searchExercises(query);

        if (active) {
          setExercises(results);
        }

      } catch {
        if (active) {
          setError('No se pudieron cargar los ejercicios.');
        }
      }
    }

    void loadExercises();

    return () => {
      active = false;
    };

  }, [query, refresh]);

  function handleExerciseCreated(exercise: Exercise) {
    setShowForm(false);
    setQuery(exercise.name);
    setRefresh(previous => previous + 1);
  }

  return (
    <section className="routines-page">

      <h1>Rutinas</h1>

      <div className="section-header">
        <h2>Mis ejercicios</h2>

        <button
          className="primary-button"
          disabled={!musclesReady}
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Nuevo
        </button>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {showForm && (
        <CreateExerciseForm
          muscleGroups={muscleGroups}
          onCreated={handleExerciseCreated}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className="exercise-search">

        <Search size={20} />

        <input
          type="search"
          aria-label="Buscar ejercicios"
          placeholder="Buscar ejercicio..."
          value={query}
          onChange={event => setQuery(event.target.value)}
        />

      </div>

      {exercises.length === 0 ? (

        <p>
          {query
            ? 'No se encontraron ejercicios.'
            : 'Todavía no tienes ejercicios registrados.'}
        </p>

      ) : (

        <div className="exercise-list">

          {exercises.map(exercise => (

            <article
              key={exercise.id}
              className="exercise-card"
            >
              <h3>{exercise.name}</h3>

              <p>
                {exercise.loadType === 'EXTERNAL'
                  ? 'Peso externo'
                  : exercise.loadType === 'WEIGHTED'
                    ? 'Lastre'
                    : 'Peso corporal'}
              </p>
            </article>

          ))}

        </div>

      )}

    </section>
  );
}