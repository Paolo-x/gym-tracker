# Reglas de negocio

## Perfil y rutinas
- Un perfil; nombre no vacío, peso corporal y altura positivos; kg y cm.
- Una sola rutina activa; guardar activa la nueva y desactiva la anterior. Eliminar o editar rutinas no altera historial.
- Cada rutina tiene al menos un día y siete asignaciones semanales; descanso se representa por ausencia de día asignado. Los días asignados deben pertenecer a la misma rutina.
- Catálogo de ejercicios vacío inicialmente; nombre obligatorio, músculos opcionales, un principal como máximo, secundarios sin duplicados. El catálogo de músculos sí puede estar precargado.
- La tira semanal representa planificación, no cumplimiento. El calendario marca entrenamientos finalizados. Próximo entrenamiento recorre semanas y no genera registros.

## Entrenamientos
- Máximo un entrenamiento por fecha local, sea borrador o finalizado. Entrenar en descanso está permitido.
- Un borrador conserva automáticamente las ediciones, incluidos valores vacíos y checks; no se incluye en calendario histórico, estadísticas o CSV de series finalizadas.
- El último entrenamiento finalizado de cada ejercicio precarga sus series (peso, reps, pausa), pero no RIR ni checks. Sin historial: tres series vacías.
- Una serie completada requiere peso válido y repeticiones enteras positivas. RIR opcional, no negativo, acepta decimales; vacío distinto de 0. Pausa opcional; los detalles seleccionados permanecen visibles al plegar el panel. No hay atributo de fallo.
- Finalizar exige al menos una serie válida marcada; descarta pendientes y convierte el borrador en finalizado de forma atómica. No hay cancelación explícita.
- Los registros históricos pueden editarse y eliminarse con confirmación para eliminación; se recalculan las estadísticas. El peso corporal histórico no cambia al modificar el perfil.

## Progreso
- Las marcas personales manuales son independientes del historial y las calculadoras.
- El gráfico mensual usa el máximo peso externo o lastre efectivamente registrado, sin importar repeticiones. Mes sin registros: ausencia de dato, no cero. El peso máximo mensual y el mayor incremento mensual son conceptos distintos.
- Progreso porcentual: (último máximo - primer máximo) / primer máximo × 100, si el denominador es positivo.
- Estancamiento de carga: máximo semanal por ejercicio, tres semanas consecutivas registradas sin superar la marca anterior; semana sin registros interrumpe el conteo (criterio técnico propuesto previamente). Un nuevo máximo termina el periodo. Semanas de lunes a domingo. Es un indicador de carga, no diagnóstico de fuerza.
- Estadísticas derivadas se recalculan desde series finalizadas; no almacenar duplicados.

## Calculadoras
- Banca y sentadilla: Brzycki = 36 × peso / (37 - reps). No usar Wathen.
- Fondos y dominadas: propuesta basada en Fit Generation, promedio de Epley, Lombardi y Brzycki sobre carga total (peso corporal + lastre), restando peso corporal al resultado. Método opcional con dos series: extrapolación lineal a una repetición. Verificar las fórmulas contra las referencias antes de programarlas.
- Mostrar RM y 95%, 90%. Para ejercicios lastrados se propone aplicar porcentajes a carga total y restar peso corporal; la interpretación exacta de resultados negativos se decidirá antes de implementar.
- Entradas inválidas no producen resultados; una repetición representa la carga real (criterio propuesto para cálculo combinado). Las estimaciones no actualizan registros ni marcas.
- Referencias: https://fitgeneration.es/calculadora/rm-fondos-paralelas/ y https://fitgeneration.es/calculadora/rm-dominadas/

## Datos
- Exportar no modifica registros. CSV de series finalizadas para análisis; JSON estructurado y respaldo completo versionado, incluyendo borradores.
- Restaurar reemplaza los datos previa confirmación y validación integral; si falla, conservar los datos existentes.
- Datos personales y respaldos reales excluidos del repositorio.

## Detalles por precisar al implementar (no son bloqueantes de la inicialización)
- Alcance exacto del filtro 1M si solo se muestran puntos mensuales; navegación por mes y etiquetas.
- Vinculación de cuatro ejercicios de progreso iniciales al catálogo vacío, sin precargar ejercicios.
- Mis RM: la maqueta original permite peso y reps, mientras una respuesta posterior menciona 1RM; confirmar si la marca manual incluye reps o solo peso antes de implementar ese formulario. El gráfico histórico sí tiene regla inequívoca de máximo peso sin importar reps.
- Mejor serie visible al entrenar: criterio exacto por validar; no confundir con máximo mensual.
- Límites prácticos de repeticiones en fórmulas, método lastrado para una repetición y casos de porcentaje negativo.
- Borrador de fecha anterior, cambios de día con un borrador activo y tratamiento de cargas asistidas; precisar sin modificar reglas confirmadas.
