# Diccionario de datos (propuesta)

UUID = string; fecha local = YYYY-MM-DD; instante = ISO 8601 UTC; `?` indica null permitido. PK = clave primaria; FK = referencia conceptual. Los tipos corresponden a TypeScript.

| Entidad | Atributos y tipos |
|---|---|
| Profile | id: UUID PK; name: string; bodyWeightKg: number; heightCm: number; activeRoutineId: UUID? FK; createdAt: instante; updatedAt: instante |
| BodyWeightHistory | id: UUID PK; profileId: UUID FK; weightKg: number; date: fecha local; recordedAt: instante |
| Routine | id: UUID PK; profileId: UUID FK; name: string; createdAt: instante; updatedAt: instante; archivedAt: instante? |
| RoutineDay | id: UUID PK; routineId: UUID FK; name: string; position: number entero positivo |
| WeeklySchedule | id: UUID PK; routineId: UUID FK; routineDayId: UUID? FK; weekday: number entero 1–7 (lunes = 1) |
| Exercise | id: UUID PK; name: string; loadType: EXTERNAL / BODYWEIGHT / WEIGHTED; rmKind: string?; createdAt: instante; updatedAt: instante; archivedAt: instante? |
| MuscleGroup | id: UUID PK; name: string único |
| ExerciseMuscle | id: UUID PK; exerciseId: UUID FK; muscleGroupId: UUID FK; role: PRIMARY / SECONDARY |
| RoutineExercise | id: UUID PK; routineDayId: UUID FK; exerciseId: UUID FK; position: number entero positivo |
| Workout | id: UUID PK; profileId: UUID FK; routineId: UUID? FK; routineDayId: UUID? FK; routineName: string; dayName: string; date: fecha local; bodyWeightKg: number?; status: DRAFT / COMPLETED; createdAt: instante; updatedAt: instante; finishedAt: instante? |
| WorkoutSet | id: UUID PK; workoutId: UUID FK; exerciseId: UUID FK; exerciseName: string; loadType: EXTERNAL / BODYWEIGHT / WEIGHTED; exercisePosition: number; setNumber: number; weightKg: number?; reps: number?; rir: number?; pause: boolean; completed: boolean |
| PersonalRecord | id: UUID PK; exerciseId: UUID FK única; weightKg: number?; reps: number? (por confirmar); createdAt: instante; updatedAt: instante |

## Validaciones
Peso corporal y altura positivos, pesos externos/lastres no negativos (uso de cero y asistencia por precisar), reps enteras positivas, posiciones enteras positivas, RIR no negativo. Una serie marcada requiere los valores obligatorios. Los borradores permiten valores vacíos. Pausa y completed son false inicialmente, RIR null. Evitar NaN e infinitos. No inventar peso corporal histórico si no hay medición conocida.
