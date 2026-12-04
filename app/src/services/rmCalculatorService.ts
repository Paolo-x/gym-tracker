export interface RmSet {
  weightKg: number;
  reps: number;
}

export interface RmResult {
  rmKg: number;
  percent95Kg: number;
  percent90Kg: number;
}

function validateReps(reps: number): void {

  if (
    !Number.isInteger(reps) ||
    reps < 1 ||
    reps > 10
  ) {
    throw new Error(
      'Introduce entre 1 y 10 repeticiones.'
    );
  }
}

function validateWeight(
  weightKg: number,
  allowZero: boolean
): void {

  if (
    !Number.isFinite(weightKg) ||
    weightKg < 0 ||
    (!allowZero && weightKg === 0)
  ) {
    throw new Error(
      'Introduce un peso válido.'
    );
  }
}

function roundWeight(weightKg: number): number {

  return Math.round(weightKg * 2) / 2 || 0;
}

function brzycki(
  weightKg: number,
  reps: number
): number {

  return weightKg * 36 / (37 - reps);
}

function epley(
  weightKg: number,
  reps: number
): number {

  return weightKg * (1 + reps / 30);
}

function lombardi(
  weightKg: number,
  reps: number
): number {

  return weightKg * Math.pow(reps, 0.1);
}

function calculateAverageRm(
  weightKg: number,
  reps: number
): number {

  if (reps === 1) {
    return weightKg;
  }

  return (
    brzycki(weightKg, reps) +
    epley(weightKg, reps) +
    lombardi(weightKg, reps)
  ) / 3;
}

function buildResult(
  totalRmKg: number,
  bodyWeightKg: number = 0
): RmResult {

  if (!Number.isFinite(totalRmKg)) {
    throw new Error(
      'No se pudo calcular el RM.'
    );
  }

  return {

    rmKg: roundWeight(
      totalRmKg - bodyWeightKg
    ),

    percent95Kg: roundWeight(
      totalRmKg * 0.95 - bodyWeightKg
    ),

    percent90Kg: roundWeight(
      totalRmKg * 0.90 - bodyWeightKg
    ),

  };
}

export function calculateExternalRm(
  weightKg: number,
  reps: number
): RmResult {

  validateWeight(weightKg, false);
  validateReps(reps);

  const estimatedRm = brzycki(
    weightKg,
    reps
  );

  return buildResult(estimatedRm);
}

export function calculateWeightedRm(
  bodyWeightKg: number,
  set: RmSet
): RmResult {

  validateWeight(bodyWeightKg, false);
  validateWeight(set.weightKg, true);
  validateReps(set.reps);

  const totalWeight =
    bodyWeightKg + set.weightKg;

  const estimatedRm = calculateAverageRm(
    totalWeight,
    set.reps
  );

  return buildResult(
    estimatedRm,
    bodyWeightKg
  );
}