import { useEffect, useState } from 'react';

import RoutineEditor from '../components/RoutineEditor';

import {
  getRoutines,
  getRoutineDetails,
  saveRoutine,
  archiveRoutine,
  type SaveRoutineInput,
} from '../services/routineService';

import {
  getExercises,
  getMuscleGroups,
} from '../services/exerciseService';

import { getProfile } from '../services/profileService';

import type { Profile } from '../models/Profile';
import type { Routine } from '../models/Routine';
import type { Exercise } from '../models/Exercise';
import type { MuscleGroup } from '../models/MuscleGroup';
import type { RoutineDetails } from '../types/RoutineDetails';

interface RoutinesPageProps {
  profile: Profile;
  onProfileChanged: (profile: Profile) => void;
}

function createDraft(profileId: string): SaveRoutineInput {
  return {
    profileId,
    name: '',
    days: Array.from({ length: 3 }, (_, index) => ({
      id: crypto.randomUUID(),
      name: `Día ${index + 1}`,
      exerciseIds: [],
    })),
    weeklySchedule: {},
  };
}

function detailsToDraft(
  details: RoutineDetails
): SaveRoutineInput {

  const weeklySchedule: SaveRoutineInput['weeklySchedule'] = {};

  for (const schedule of details.weeklySchedule) {
    weeklySchedule[schedule.weekday] = schedule.routineDayId;
  }

  return {
    id: details.routine.id,
    profileId: details.routine.profileId,
    name: details.routine.name,

    days: details.days.map(day => ({
      id: day.id,
      name: day.name,

      exerciseIds: details.exercises
        .filter(exercise => exercise.routineDayId === day.id)
        .sort((a, b) => a.position - b.position)
        .map(exercise => exercise.exerciseId),
    })),

    weeklySchedule,
  };
}

export default function RoutinesPage({
  profile,
  onProfileChanged,
}: RoutinesPageProps) {

  const { id: profileId, activeRoutineId } = profile;

  const [routines, setRoutines] = useState<Routine[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);

  const [draft, setDraft] =
    useState<SaveRoutineInput | null>(null);

  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {

    let active = true;

    async function loadData() {
      try {

        const [
          savedRoutines,
          savedExercises,
          savedMuscleGroups,
        ] = await Promise.all([
          getRoutines(profileId),
          getExercises(),
          getMuscleGroups(),
        ]);

        const selectedRoutine =
          savedRoutines.find(
            routine => routine.id === activeRoutineId
          ) ?? savedRoutines[0];

        const details = selectedRoutine
          ? await getRoutineDetails(profileId, selectedRoutine.id)
          : null;

        if (active) {
          setRoutines(savedRoutines);
          setExercises(savedExercises);
          setMuscleGroups(savedMuscleGroups);

          setDraft(
            details ? detailsToDraft(details) : null
          );

          setReady(true);
        }

      } catch {
        if (active) {
          setError('No se pudieron cargar las rutinas.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };

  }, [profileId, activeRoutineId]);

  async function syncProfile() {
    try {
      const updatedProfile = await getProfile();

      if (!updatedProfile) {
        throw new Error('Perfil no encontrado.');
      }

      onProfileChanged(updatedProfile);

    } catch {
      setError(
        'Los cambios se guardaron, pero debes recargar la aplicación para actualizar el perfil.'
      );
    }
  }

  function handleNewRoutine() {
    setError('');
    setMessage('');
    setDraft(createDraft(profileId));
  }

  async function handleSelectRoutine(routineId: string) {
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const details = await getRoutineDetails(
        profileId,
        routineId
      );

      setDraft(detailsToDraft(details));

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo cargar la rutina.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!draft || busy) {
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const savedRoutine = await saveRoutine(draft);

      setRoutines(previous =>
        [
          ...previous.filter(
            routine => routine.id !== savedRoutine.id
          ),
          savedRoutine,
        ].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );

      setDraft({
        ...draft,
        id: savedRoutine.id,
        name: savedRoutine.name,
      });

      setMessage('Rutina guardada y activada correctamente.');

      await syncProfile();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la rutina.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive() {
    if (!draft?.id || busy) {
      return;
    }

    const confirmed = window.confirm(
      `¿Quieres eliminar la rutina "${draft.name}"?`
    );

    if (!confirmed) {
      return;
    }

    const routineId = draft.id;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await archiveRoutine(profileId, routineId);

      setRoutines(previous =>
        previous.filter(routine => routine.id !== routineId)
      );

      setDraft(null);
      setMessage('Rutina eliminada correctamente.');

      await syncProfile();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar la rutina.'
      );
    } finally {
      setBusy(false);
    }
  }

  function handleExerciseCreated(exercise: Exercise) {
    setExercises(previous =>
      [...previous, exercise].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    );
  }

  if (loading) {
    return <p>Cargando rutinas...</p>;
  }

  return (
    <section className="routines-page">

      <h1>Rutinas</h1>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="success-message" role="status">
          {message}
        </p>
      )}

      <div className="routine-tabs">

        {routines.map(routine => (
          <button
            type="button"
            key={routine.id}
            disabled={busy}
            className={`routine-tab ${
              draft?.id === routine.id ? 'selected' : ''
            }`}
            onClick={() =>
              void handleSelectRoutine(routine.id)
            }
          >
            {routine.name}

            {routine.id === activeRoutineId && (
              <small>Activa</small>
            )}
          </button>
        ))}

        <button
          type="button"
          className="primary-button"
          disabled={busy || !ready}
          onClick={handleNewRoutine}
        >
          + Nueva
        </button>

      </div>

      {!draft && ready && (
        <div className="exercise-card">
          <h2>Mis rutinas</h2>

          <p>
            {routines.length === 0
              ? 'Todavía no tienes rutinas. Crea tu primera rutina de entrenamiento.'
              : 'Selecciona una rutina o crea una nueva.'}
          </p>
        </div>
      )}

      {draft && (
        <RoutineEditor
          key={draft.id ?? 'new'}
          draft={draft}
          exercises={exercises}
          muscleGroups={muscleGroups}
          busy={busy}
          onChange={setDraft}
          onExerciseCreated={handleExerciseCreated}
          onSave={() => void handleSave()}
          onArchive={() => void handleArchive()}
        />
      )}

    </section>
  );
}