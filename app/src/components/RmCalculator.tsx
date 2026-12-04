import { useState } from 'react';

import type { FormEvent } from 'react';

import {
  Calculator,
  RotateCcw,
} from 'lucide-react';

import {
  calculateExternalRm,
  calculateWeightedRm,
} from '../services/rmCalculatorService';

import type {
  RmResult,
} from '../services/rmCalculatorService';

import type {
  PersonalRecordKey,
} from '../constants/personalRecords';

interface RmCalculatorProps {
  exerciseKey: PersonalRecordKey;
  exerciseName: string;
  weighted: boolean;
  profileWeightKg: number;
}

function parseNumber(value: string): number {

  const normalized = value
    .trim()
    .replace(',', '.');

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return NaN;
  }

  return Number(normalized);
}

function formatWeight(weightKg: number): string {

  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 2,
  }).format(weightKg);
}

function formatLoad(weightKg: number): string {

  if (weightKg < 0) {

    return `${formatWeight(
      Math.abs(weightKg)
    )} kg de asistencia`;
  }

  return `${formatWeight(weightKg)} kg`;
}

export default function RmCalculator({
  exerciseKey,
  exerciseName,
  weighted,
  profileWeightKg,
}: RmCalculatorProps) {

  const [bodyWeight, setBodyWeight] = useState(
    String(profileWeightKg).replace('.', ',')
  );

  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const [result, setResult] =
    useState<RmResult | null>(null);

  const [error, setError] = useState('');

  function updateField(
    value: string,
    setter: (value: string) => void,
    integerOnly: boolean = false
  ) {

    const pattern = integerOnly
      ? /^\d*$/
      : /^\d*([.,]\d*)?$/;

    if (!pattern.test(value)) {
      return;
    }

    setter(value);

    setResult(null);
    setError('');
  }

  function handleCalculate(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setError('');
    setResult(null);

    try {

      const calculatedResult = weighted

        ? calculateWeightedRm(
            parseNumber(bodyWeight),

            {
              weightKg: parseNumber(weight),
              reps: parseNumber(reps),
            }
          )

        : calculateExternalRm(
            parseNumber(weight),
            parseNumber(reps)
          );

      setResult(calculatedResult);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo calcular el RM.'
      );
    }
  }

  function resetCalculator() {

    setBodyWeight(
      String(profileWeightKg).replace('.', ',')
    );

    setWeight('');
    setReps('');

    setResult(null);
    setError('');
  }

  return (
    <article className="rm-calculator">

      <div className="rm-calculator-heading">

        <h3>{exerciseName}</h3>

        <button
          type="button"
          className="rm-reset-button"
          aria-label={`Limpiar calculadora de ${exerciseName}`}
          onClick={resetCalculator}
        >
          <RotateCcw size={18} />
        </button>

      </div>

      <form
        className="rm-calculator-form"
        onSubmit={handleCalculate}
      >

        {weighted && (

          <>

            <label htmlFor={`${exerciseKey}-bodyweight`}>
              Peso corporal (kg)
            </label>

            <input
              id={`${exerciseKey}-bodyweight`}
              type="text"
              inputMode="decimal"
              placeholder="Ingresar peso corporal"
              value={bodyWeight}
              required

              onChange={event =>
                updateField(
                  event.target.value,
                  setBodyWeight
                )
              }
            />

          </>

        )}

        <div className="rm-input-group">

          <label htmlFor={`${exerciseKey}-weight`}>

            {weighted
              ? 'Lastre utilizado (kg)'
              : 'Peso levantado (kg)'}

          </label>

          <input
            id={`${exerciseKey}-weight`}
            type="text"
            inputMode="decimal"
            placeholder="Ingresar peso"
            value={weight}
            required

            onChange={event =>
              updateField(
                event.target.value,
                setWeight
              )
            }
          />

          <label htmlFor={`${exerciseKey}-reps`}>
            Repeticiones
          </label>

          <input
            id={`${exerciseKey}-reps`}
            type="text"
            inputMode="numeric"
            placeholder="Ingresar repeticiones"
            value={reps}
            required

            onChange={event =>
              updateField(
                event.target.value,
                setReps,
                true
              )
            }
          />

        </div>

        {error && (

          <p className="form-error" role="alert">
            {error}
          </p>

        )}

        <button
          type="submit"
          className="primary-button full-width"
        >
          <Calculator size={18} />
          Calcular RM
        </button>

      </form>

      {result && (

        <section
          className="rm-calculator-result"
          aria-live="polite"
        >

          <span className="rm-result-label">

            {weighted
              ? 'RM estimado de lastre'
              : 'RM estimado'}

          </span>

          <strong className="rm-result-weight">

            {formatWeight(result.rmKg)}

            <span>kg × 1</span>

          </strong>

          <div className="rm-percentage-list">

            <div>

              <span>95 %</span>

              <strong>
                {formatLoad(result.percent95Kg)}
              </strong>

            </div>

            <div>

              <span>90 %</span>

              <strong>
                {formatLoad(result.percent90Kg)}
              </strong>

            </div>

          </div>

          <p className="rm-calculator-help">

            {weighted
              ? 'Los porcentajes consideran el peso corporal y el lastre.'
              : 'Resultado calculado mediante la fórmula de Brzycki.'}

          </p>

        </section>

      )}

    </article>
  );
}