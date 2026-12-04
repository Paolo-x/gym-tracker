# Arquitectura de software

PWA local-first. React + TypeScript + Vite. IndexedDB con Dexie. Sin backend ni API en la primera versión. Alojamiento estático HTTPS; solo distribuye archivos de la app, no recibe registros personales.

```mermaid
flowchart TD
    A[Pages / Components] --> H[Hooks]
    H --> S[Services]
    S --> R[Repositories]
    R --> D[(IndexedDB / Dexie)]
    S --> F[Pure formulas and analytics]
    S --> E[CSV / JSON export]
    E --> P[Python / SQL on Ubuntu]
    W[Service worker] --> A
```

## Estructura objetivo
- app/src/pages: Inicio, Rutinas, Entrenar, Progreso, configuración inicial y perfil/ajustes.
- app/src/components y layouts: interfaz reutilizable y navegación inferior.
- app/src/hooks: estado y coordinación de la interfaz.
- app/src/models: tipos e interfaces.
- app/src/services: perfil, peso corporal, rutinas, planificación, ejercicios, entrenamientos, historial, marcas, progreso, estancamiento, calculadoras, exportación y respaldos.
- app/src/repositories: consultas y escrituras.
- app/src/database: esquema y migraciones Dexie.
- app/src/utils y constants: funciones puras y configuraciones.
- app/tests: pruebas.
- data-science/: notebooks, datasets/sample (ficticios), datasets/raw y processed (privados), src, tests, pyproject.toml.
- docs/: especificación y decisiones.
- .github/workflows/: CI posterior.

Herramientas propuestas: Tailwind CSS, React Router, Lucide React, Recharts, dnd-kit, Vite PWA, Vitest, React Testing Library y Playwright. Incorporarlas cuando hagan falta. Python: Pandas, NumPy, DuckDB, Jupyter, Matplotlib, Seaborn, SciPy, Scikit-learn y Pytest en etapas posteriores.

## Pruebas
Unitarias de fórmulas, máximos, progreso, estancamiento, validación y planificación. Integración de persistencia, borrador, finalización, historial, eliminación de rutina y respaldos. Pruebas de interfaz y flujo completo. Verificación manual de instalación, offline y recuperación en iPhone real; la emulación no sustituye esta comprobación.

## Privacidad
Service worker almacena recursos de la aplicación; IndexedDB almacena datos. El respaldo mitiga la posible eliminación del almacenamiento web por iOS. Sin telemetría, CDN de recursos imprescindibles ni API de IA obligatoria. Mantener la misma URL/origen de despliegue para acceder a los datos almacenados.
