# Requisitos — GymTracker v1.0

## Alcance funcional
| ID | Requisito |
|---|---|
| RF-01 | Primera apertura: solicitar solo nombre, peso corporal y estatura. Perfil local único, sin cuenta ni contraseña. |
| RF-02 | Mostrar inicial del nombre en el icono de perfil; permitir editar nombre, peso y estatura y abrir ajustes. |
| RF-03 | Inicio: saludo, tarjeta de entrenamiento de hoy o descanso, tira semanal con entrenamiento/descanso/hoy, próximo entrenamiento y calendario mensual con días entrenados. |
| RF-04 | Si no hay rutina activa, mostrar acción para crear la primera. Desde el inicio se puede comenzar el entrenamiento de hoy y consultar el próximo sin crear registros. |
| RF-05 | Calendario: navegar entre meses, consultar y editar entrenamientos por fecha, registrar fechas anteriores y eliminar entrenamientos con confirmación. |
| RF-06 | Crear, editar, guardar, activar y eliminar rutinas; conservar varias rutinas y solo una activa. Guardar una rutina la activa. |
| RF-07 | Definir cantidad, nombre y orden de días de cada rutina. Asignar cada día de lunes a domingo a un día de esa rutina o descanso. |
| RF-08 | Catálogo de ejercicios inicialmente vacío. Buscar ejercicios propios, crear por nombre y asignar opcionalmente un músculo principal y varios secundarios. |
| RF-09 | Agregar, quitar y reordenar ejercicios de un día mediante arrastre. Reutilizar ejercicios existentes. |
| RF-10 | Entrenar: seleccionar día mediante pestañas; permitir entrenar aun en día de descanso. Mostrar ejercicios y series individuales editables, con check por serie. |
| RF-11 | Autorrellenar peso, repeticiones y pausa del último entrenamiento finalizado del ejercicio, sin importar la rutina. RIR vacío. Sin historial, tres series vacías. |
| RF-12 | Agregar y eliminar series. Mostrar/ocultar detalles opcionales por ejercicio: RIR y pausa. Al ocultar, mostrar solo valores seleccionados en su serie, incluso RIR 0. |
| RF-13 | Guardado automático local como borrador de todas las modificaciones; recuperar tras cerrar la app. Sin botón de cancelar. |
| RF-14 | Finalizar entrenamiento explícitamente; guardar solo series con check, exigir al menos una válida completada. Un entrenamiento por fecha. |
| RF-15 | Historial: mostrar ejercicios, series, peso, repeticiones, RIR y pausa. Reflejar ediciones y eliminaciones en calendario y estadísticas. |
| RF-16 | Mis RM: marcas introducidas y editadas manualmente; seguimiento inicial de banca, sentadilla, fondos y dominadas, posibilidad de agregar o quitar ejercicios sin perder historial. Nunca actualizar automáticamente una marca. |
| RF-17 | Evolución: gráficos por ejercicio con desplazamiento horizontal, filtros 1M, 3M, 6M, 1A; mostrar mayor peso real por mes, porcentaje de progreso, mes con mayor carga y mayor mejora mensual. No usar RM estimado como fuente. |
| RF-18 | Detectar estancamiento de carga tras tres semanas consecutivas con registros sin superar la marca anterior; mostrar duración en semanas. |
| RF-19 | Calculadoras independientes, desplazables, entrada por teclado de peso y repeticiones; Brzycki para banca y sentadilla; método Fit Generation para fondos y dominadas. Mostrar RM, 95% y 90%. |
| RF-20 | Calculadoras lastradas: usar peso corporal actual del perfil; permitir cambiarlo temporalmente y volver al valor actualizado del perfil al iniciar otro cálculo. |
| RF-21 | Guardar historial del peso corporal con fecha y mostrar su evolución en Progreso. Conservar peso corporal histórico en entrenamientos. |
| RF-22 | Ajustes: exportar datos CSV y JSON, generar respaldo completo y restaurarlo tras validación y confirmación, ofreciendo respaldar los datos actuales. |

## No funcionales
- PWA instalable en iPhone desde Safari, offline tras preparación inicial; actualizaciones requieren conexión.
- Datos locales, sin transmisión automática a servidores, sin autenticación, publicidad ni pagos obligatorios.
- Diseño móvil oscuro inspirado en la maqueta original, cuatro pestañas: Inicio, Rutinas, Entrenar, Progreso.
- Persistencia tras cierre normal, validación de datos, transacciones atómicas y respaldo para mitigar pérdida del almacenamiento web.
- Código modular y tipado, pruebas automatizadas, historial Git y documentación reproducible en Ubuntu.
- Controles táctiles accesibles, registro ágil y valores decimales con coma admitidos en la interfaz.

## Fuera de v1.0
- Importar rutinas desde otras rutinas (solo conservar compatibilidad del modelo; no diseñar interfaz ni programar ahora).
- Importar texto desde Pages, integración de IA, ML, dashboards externos y análisis estadístico avanzado.
- Publicación en tiendas, cuentas, sincronización en nube, rachas, cumplimiento semanal, tiempo entrenado, volumen en Inicio, atributo de fallo muscular.

Los análisis simples de progreso y estancamiento sí pertenecen a v1.0; el módulo Python avanzado llegará posteriormente.
