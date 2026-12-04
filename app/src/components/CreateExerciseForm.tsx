import { useState, type FormEvent } from 'react';

import { createExercise } from '../services/exerciseService';

import type {
  Exercise,
  LoadType,
  RmKind,
} from '../models/Exercise';

import type { MuscleGroup } from '../models/MuscleGroup';

interface CreateExerciseFormProps {
  muscleGroups: MuscleGroup[];
  onCreated: (exercise: Exercise) => void;
  onCancel: () => void;
}

export default function CreateExerciseForm({
  muscleGroups,
  onCreated,
  onCancel,
}: CreateExerciseFormProps) {

  const [name, setName] = useState('');
  const [loadType, setLoadType] = useState<LoadType>('EXTERNAL');
  const [rmKind, setRmKind] = useState<RmKind | ''>('');
  const [primaryMuscleId, setPrimaryMuscleId] = useState('');
  const [secondaryMuscleIds, setSecondaryMuscleIds] =
    useState<string[]>([]);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleSecondaryMuscle(muscleId: string) {
    setSecondaryMuscleIds(previous =>
      previous.includes(muscleId)
        ? previous.filter(id => id !== muscleId)
        : [...previous, muscleId]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSaving(true);

    try {
      const exercise = await createExercise({
        name,
        loadType,
        rmKind: rmKind || null,
        primaryMuscleId: primaryMuscleId || null,
        secondaryMuscleIds,
      });

      onCreated(exercise);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo crear el ejercicio.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="exercise-form"
      onSubmit={handleSubmit}
    >
      <h2>Crear ejercicio</h2>

      <label htmlFor="exercise-name">
        Nombre del ejercicio
      </label>

      <input
        id="exercise-name"
        type="text"
        value={name}
        onChange={event => setName(event.target.value)}
        placeholder="Ej. Press banca"
        required
      />

      <label htmlFor="load-type">
        Tipo de carga
      </label>

      <select
        id="load-type"
        value={loadType}
        onChange={event => {
          setLoadType(event.target.value as LoadType);
          setRmKind('');
        }}
      >
        <option value="EXTERNAL">Peso externo</option>
        <option value="BODYWEIGHT">Peso corporal</option>
        <option value="WEIGHTED">Lastre</option>
      </select>

      <details className="exercise-details">

        <summary>Mostrar detalles opcionales</summary>

        <label htmlFor="primary-muscle">
          Músculo principal
        </label>

        <select
          id="primary-muscle"
          value={primaryMuscleId}
          onChange={event => {
            const muscleId = event.target.value;

            setPrimaryMuscleId(muscleId);

            setSecondaryMuscleIds(previous =>
              previous.filter(id => id !== muscleId)
            );
          }}
        >
          <option value="">Sin seleccionar</option>

          {muscleGroups.map(muscle => (
            <option key={muscle.id} value={muscle.id}>
              {muscle.name}
            </option>
          ))}
        </select>

        <p>Músculos secundarios</p>

        <div className="muscle-options">
          {muscleGroups
            .filter(muscle => muscle.id !== primaryMuscleId)
            .map(muscle => (
              <label key={muscle.id} className="muscle-option">

                <input
                  type="checkbox"
                  checked={secondaryMuscleIds.includes(muscle.id)}
                  onChange={() => toggleSecondaryMuscle(muscle.id)}
                />

                {muscle.name}

              </label>
            ))}
        </div>

        <label htmlFor="rm-kind">
          Calculadora de RM asociada
        </label>

        <select
          id="rm-kind"
          value={rmKind}
          onChange={event =>
            setRmKind(event.target.value as RmKind | '')
          }
        >
          <option value="">Ninguna</option>

          {loadType === 'EXTERNAL' && (
            <>
              <option value="BENCH_PRESS">Press banca</option>
              <option value="SQUAT">Sentadilla</option>
            </>
          )}

          {loadType === 'WEIGHTED' && (
            <>
              <option value="DIPS">Fondos lastrados</option>
              <option value="PULL_UP">Dominadas lastradas</option>
            </>
          )}
        </select>

      </details>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="primary-button"
        disabled={saving}
      >
        {saving ? 'Guardando...' : 'Crear ejercicio'}
      </button>

      <button
        type="button"
        className="secondary-button"
        onClick={onCancel}
        disabled={saving}
      >
        Cancelar
      </button>

    </form>
  );
}