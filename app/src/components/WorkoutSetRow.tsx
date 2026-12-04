import { useState } from 'react';
import { X } from 'lucide-react';

import type { WorkoutSet } from '../models/WorkoutSet';
import type { DraftSetValues } from '../types/WorkoutDetails';

interface WorkoutSetRowProps {
  set: WorkoutSet;
  showDetails: boolean;
  readOnly: boolean;
  canRemove: boolean;
  onChange: (changes: Partial<DraftSetValues>) => void;
  onRemove: () => void;
}

function formatNumber(value: number | null): string {

  return value === null
    ? ''
    : String(value).replace('.', ',');
}

function parseDecimal(value: string): number | null {

  const normalized = value.trim().replace(',', '.');

  if (
    normalized === '' ||
    normalized === '.'
  ) {
    return null;
  }

  return Number(normalized);
}

export default function WorkoutSetRow({
  set,
  showDetails,
  readOnly,
  canRemove,
  onChange,
  onRemove,
}: WorkoutSetRowProps) {

  const [weight, setWeight] = useState(
    formatNumber(set.weightKg)
  );

  const [reps, setReps] = useState(
    formatNumber(set.reps)
  );

  const [rir, setRir] = useState(
    formatNumber(set.rir)
  );

  const isBodyweight =
    set.exerciseLoadType === 'BODYWEIGHT';

  function handleWeight(value: string) {

    if (!/^\d*([.,]\d*)?$/.test(value)) {
      return;
    }

    const parsed = parseDecimal(value);

    if (parsed !== null && !Number.isFinite(parsed)) {
      return;
    }

    setWeight(value);

    onChange({
      weightKg: parsed,
      ...(parsed === null ? { completed: false } : {}),
    });
  }

  function handleReps(value: string) {

    if (!/^\d*$/.test(value)) {
      return;
    }

    const parsed = value === ''
      ? null
      : Number(value);

    if (
      parsed !== null &&
      (!Number.isSafeInteger(parsed) || parsed <= 0)
    ) {
      return;
    }

    setReps(value);

    onChange({
      reps: parsed,
      ...(parsed === null ? { completed: false } : {}),
    });
  }

  function handleRir(value: string) {

    if (!/^\d*([.,]\d*)?$/.test(value)) {
      return;
    }

    const parsed = parseDecimal(value);

    if (parsed !== null && !Number.isFinite(parsed)) {
      return;
    }

    setRir(value);

    onChange({ rir: parsed });
  }

  return (
    <div
      className={`workout-set ${
        set.completed ? 'set-completed' : ''
      }`}
    >
      <div className="workout-set-grid">

        <span className="set-number">
          {set.setNumber}
        </span>

        <input
          type="text"
          inputMode="decimal"
          aria-label={`Peso de la serie ${set.setNumber}`}
          placeholder="kg"
          value={isBodyweight ? '0' : weight}
          disabled={readOnly || isBodyweight}
          onChange={event =>
            handleWeight(event.target.value)
          }
        />

        <input
          type="text"
          inputMode="numeric"
          aria-label={`Repeticiones de la serie ${set.setNumber}`}
          placeholder="Reps"
          value={reps}
          disabled={readOnly}
          onChange={event =>
            handleReps(event.target.value)
          }
        />

        <input
          type="checkbox"
          className="set-checkbox"
          aria-label={`Completar serie ${set.setNumber}`}
          checked={set.completed}
          disabled={
            readOnly ||
            set.weightKg === null ||
            set.reps === null
          }
          onChange={event =>
            onChange({
              completed: event.target.checked,
            })
          }
        />

        <button
          type="button"
          className="icon-button danger-button"
          aria-label={`Eliminar serie ${set.setNumber}`}
          disabled={readOnly || !canRemove}
          onClick={onRemove}
        >
          <X size={16} />
        </button>

      </div>

      {showDetails ? (

        <div className="set-details">

          <label className="rir-field">

            RIR

            <input
              type="text"
              inputMode="decimal"
              value={rir}
              placeholder="Opcional"
              disabled={readOnly}
              onChange={event =>
                handleRir(event.target.value)
              }
            />

          </label>

          <label className="pause-field">

            <input
              type="checkbox"
              checked={set.pause}
              disabled={readOnly}
              onChange={event =>
                onChange({
                  pause: event.target.checked,
                })
              }
            />

            Pausa

          </label>

        </div>

      ) : (

        (set.pause || set.rir !== null) && (

          <div className="set-detail-summary">

            {set.pause && <span>Pausa</span>}

            {set.rir !== null && (
              <span>RIR: {formatNumber(set.rir)}</span>
            )}

          </div>

        )

      )}

    </div>
  );
}