# Modelo de datos

Propuesta lógica local: IndexedDB con Dexie, UUID, fechas de entrenamiento locales YYYY-MM-DD, instantes ISO 8601 UTC. Las claves foráneas conceptuales se validarán por código. No se ha creado todavía el esquema físico.

```mermaid
erDiagram
    Profile ||--o{ BodyWeightHistory : registra
    Profile ||--o{ Routine : posee
    Profile ||--o{ Workout : realiza
    Routine o|--o| Profile : activa
    Routine ||--|{ RoutineDay : contiene
    Routine ||--|{ WeeklySchedule : planifica
    RoutineDay o|--o{ WeeklySchedule : asigna
    RoutineDay ||--o{ RoutineExercise : incluye
    Exercise ||--o{ RoutineExercise : reutiliza
    Exercise ||--o{ ExerciseMuscle : trabaja
    MuscleGroup ||--o{ ExerciseMuscle : clasifica
    Routine o|--o{ Workout : origina
    RoutineDay o|--o{ Workout : corresponde
    Workout ||--o{ WorkoutSet : contiene
    Exercise ||--o{ WorkoutSet : registra
    Exercise ||--o| PersonalRecord : seguimiento
```

## Integridad e índices propuestos
- Profile.activeRoutineId: referencia a rutina no archivada del mismo perfil.
- WeeklySchedule: índice único compuesto [routineId+weekday], exactamente 7 entradas por rutina; día referido de esa rutina.
- RoutineDay: índice routineId; orden por position. RoutineExercise: [routineDayId+position], exerciseId.
- ExerciseMuscle: índice único [exerciseId+muscleGroupId]; un principal como máximo por ejercicio, validado por servicio.
- Workout: índice único [profileId+date]; índice status; referencias opcionales a rutina y día; guardar nombre histórico y peso corporal.
- WorkoutSet: índices workoutId y exerciseId; posición y número de serie coherentes dentro del ejercicio. Guardar nombre y tipo de carga histórico.
- PersonalRecord: exerciseId único. Vincular seguimiento inicial al catálogo vacío es decisión aún abierta.
- BodyWeightHistory: profileId, date; guardar nueva medición cuando cambia el peso.

Las rutinas y ejercicios podrán archivarse para preservar referencias históricas. Si se quita un día, se revisarán referencias y planificación sin alterar las etiquetas históricas del entrenamiento. Los campos null/boolean se pueden almacenar pero no se usarán como claves de índices.

## Transacciones previstas
Crear/activar rutina y guardar planificación; actualizar peso y su historial; finalizar entrenamiento; eliminar histórico; restaurar respaldo completo. En caso de error, revertir la operación.

## Análisis
Una fila por serie finalizada en el CSV; exportar identificadores, fecha, ejercicio, carga, reps, RIR, pausa, peso corporal y posición. Incluir asociaciones musculares como datos adicionales (sin multiplicar series en el CSV principal). No almacenar estadísticas derivadas.
