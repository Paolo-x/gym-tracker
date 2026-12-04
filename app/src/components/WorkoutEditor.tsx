import { useEffect, useRef, useState } from 'react';

import WorkoutExerciseCard from './WorkoutExerciseCard';

import {
  updateDraftSet,
  getPreviousExercisePerformances,
  finishWorkout,
} from '../services/workoutService';

import {
  addSet,
  removeSet,
} from '../services/workoutSetService';

import type { WorkoutSet } from '../models/WorkoutSet';

import type {
  WorkoutDetails,
  DraftSetValues,
} from '../types/WorkoutDetails';

import type {
  PreviousExercisePerformance,
} from '../types/PreviousExercisePerformance';

interface WorkoutEditorProps {
  profileId: string;
  initialDetails: WorkoutDetails;
}

export default function WorkoutEditor({
  profileId,
  initialDetails,
}: WorkoutEditorProps) {

  const [details, setDetails] =
    useState<WorkoutDetails>(initialDetails);

  const [previous, setPrevious] = useState(
    new Map<string, PreviousExercisePerformance>()
  );

  const [pending, setPending] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');

  const currentDetails = useRef(initialDetails);

  const saveQueue = useRef<Promise<void>>(
    Promise.resolve()
  );

  const pendingCount = useRef(0);
  const busyRef = useRef(false);
  const saveFailedRef = useRef(false);

  const workoutId = details.workout.id;

  const isCompleted =
    details.workout.status === 'COMPLETED';

  useEffect(() => {

    let active = true;

    async function loadPrevious() {

      try {

        const exerciseIds = [
          ...new Set(
            initialDetails.sets.map(set => set.exerciseId)
          ),
        ];

        const result = await getPreviousExercisePerformances(
          profileId,
          exerciseIds,
          initialDetails.workout.date
        );

        if (active) {
          setPrevious(result);
        }

      } catch {

        if (active) {
          setHistoryError(
            'No se pudieron consultar las marcas anteriores.'
          );
        }
      }
    }

    void loadPrevious();

    return () => {
      active = false;
    };

  }, [profileId, initialDetails]);

  function replaceDetails(updated: WorkoutDetails) {

    currentDetails.current = updated;

    setDetails(updated);
  }

  function enqueueSave(set: WorkoutSet) {

    const values: DraftSetValues = {
      weightKg: set.weightKg,
      reps: set.reps,
      rir: set.rir,
      pause: set.pause,
      completed: set.completed,
    };

    pendingCount.current += 1;

    setPending(pendingCount.current);

    saveQueue.current = saveQueue.current
      .then(async () => {

        await updateDraftSet(
          profileId,
          workoutId,
          set.id,
          values
        );

      })
      .catch(error => {

        saveFailedRef.current = true;

        setSaveFailed(true);

        setError(
          error instanceof Error
            ? error.message
            : 'No se pudieron guardar los cambios.'
        );

      })
      .finally(() => {

        pendingCount.current -= 1;

        setPending(pendingCount.current);

      });
  }

  function handleSetChange(
    setId: string,
    changes: Partial<DraftSetValues>
  ) {

    const current = currentDetails.current;

    if (
      busyRef.current ||
      current.workout.status !== 'DRAFT'
    ) {
      return;
    }

    const original = current.sets.find(
      set => set.id === setId
    );

    if (!original) {
      return;
    }

    const updatedSet: WorkoutSet = {
      ...original,
      ...changes,
    };

    if (
      updatedSet.weightKg === null ||
      updatedSet.reps === null
    ) {
      updatedSet.completed = false;
    }

    replaceDetails({
      ...current,
      sets: current.sets.map(set =>
        set.id === setId ? updatedSet : set
      ),
    });

    enqueueSave(updatedSet);
  }

  function retrySave() {

    if (
      pendingCount.current > 0 ||
      busyRef.current ||
      currentDetails.current.workout.status !== 'DRAFT'
    ) {
      return;
    }

    saveFailedRef.current = false;

    setSaveFailed(false);
    setError('');

    for (const set of currentDetails.current.sets) {
      enqueueSave(set);
    }
  }

  async function runMutation(
    action: () => Promise<WorkoutDetails>
  ) {

    if (
      busyRef.current ||
      pendingCount.current > 0 ||
      saveFailedRef.current ||
      currentDetails.current.workout.status !== 'DRAFT'
    ) {
      return;
    }

    busyRef.current = true;

    setBusy(true);
    setError('');

    try {

      const result = await action();

      replaceDetails(result);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo realizar la operación.'
      );

    } finally {

      busyRef.current = false;

      setBusy(false);
    }
  }

  async function handleFinish() {

    const sets = currentDetails.current.sets;

    const completedCount = sets.filter(
      set => set.completed
    ).length;

    if (completedCount === 0) {

      setError('Debes completar al menos una serie.');

      return;
    }

    const incompleteCount =
      sets.length - completedCount;

    if (incompleteCount > 0) {

      const confirmed = window.confirm(
        `Hay ${incompleteCount} series sin marcar. ` +
        'Solo se guardarán las series completadas. ' +
        '¿Finalizar entrenamiento?'
      );

      if (!confirmed) {
        return;
      }
    }

    await runMutation(() =>
      finishWorkout(profileId, workoutId)
    );
  }

  const groupedExercises =
    new Map<string, WorkoutSet[]>();

  for (const set of details.sets) {

    const group = groupedExercises.get(
      set.exerciseId
    );

    if (group) {

      group.push(set);

    } else {

      groupedExercises.set(
        set.exerciseId,
        [set]
      );
    }
  }

  const exerciseGroups = [
    ...groupedExercises.entries(),
  ];

  const operationsDisabled =
    busy || pending > 0 || saveFailed;

  return (
    <section className="workout-editor">

      <div className="workout-session-header">

        <h2>{details.workout.dayName}</h2>

        <p>
          {details.workout.routineName}
          {' · '}
          {details.workout.bodyWeightKg} kg corporal
        </p>

        <p className="workout-save-status" role="status">

          {isCompleted
            ? 'Entrenamiento finalizado'
            : pending > 0 || busy
              ? 'Guardando cambios...'
              : saveFailed
                ? 'Hay cambios sin guardar'
                : 'Cambios guardados localmente'}

        </p>

      </div>

      {historyError && (
        <p className="form-error">
          {historyError}
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {saveFailed && (

        <button
          type="button"
          className="secondary-button full-width"
          disabled={pending > 0 || busy}
          onClick={retrySave}
        >
          Reintentar guardado
        </button>

      )}

      <fieldset
        className="workout-exercise-list"
        disabled={busy}
      >

        {exerciseGroups.map(([exerciseId, sets], index) => {

          const firstSet = sets[0];

          if (!firstSet) {
            return null;
          }

          const previousPerformance = previous.get(
            exerciseId
          );

          const compatiblePrevious =
            previousPerformance &&
            previousPerformance.sets.every(
              set =>
                set.exerciseLoadType ===
                firstSet.exerciseLoadType
            )
              ? previousPerformance
              : undefined;

          return (
            <WorkoutExerciseCard
              key={exerciseId}
              exerciseName={firstSet.exerciseName}
              sets={sets}
              previous={compatiblePrevious}
              initiallyExpanded={index === 0}
              readOnly={isCompleted}
              busy={operationsDisabled}

              onSetChange={(setId, changes) =>
                handleSetChange(setId, changes)
              }

              onAddSet={() =>
                void runMutation(() =>
                  addSet(
                    profileId,
                    workoutId,
                    exerciseId
                  )
                )
              }

              onRemoveSet={setId =>
                void runMutation(() =>
                  removeSet(
                    profileId,
                    workoutId,
                    setId
                  )
                )
              }
            />
          );
        })}

      </fieldset>

      {!isCompleted ? (

        <button
          type="button"
          className="primary-button full-width finish-workout-button"
          disabled={operationsDisabled}
          onClick={() => void handleFinish()}
        >
          Finalizar entrenamiento
        </button>

      ) : (

        <article className="home-card">

          <h2>Entrenamiento finalizado</h2>

          <p>
            Tus series se han guardado correctamente
            en el historial.
          </p>

        </article>

      )}

    </section>
  );
}