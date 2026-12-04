import { GripVertical, X } from 'lucide-react';

import { DragDropProvider } from '@dnd-kit/react';

import {
  useSortable,
  isSortable,
} from '@dnd-kit/react/sortable';

import {
  PointerSensor,
  PointerActivationConstraints,
  KeyboardSensor,
} from '@dnd-kit/dom';

import type { Exercise } from '../models/Exercise';

interface SortableExerciseProps {
  id: string;
  name: string;
  index: number;
  onRemove: () => void;
}

function SortableExercise({
  id,
  name,
  index,
  onRemove,
}: SortableExerciseProps) {

  const {
    ref,
    handleRef,
    isDragging,
  } = useSortable({
    id,
    index,
  });

  return (
    <div
      ref={ref}
      className={`routine-exercise-row ${
        isDragging ? 'dragging' : ''
      }`}
    >
      <button
        ref={handleRef}
        type="button"
        className="drag-handle"
        aria-label={`Reordenar ${name}`}
      >
        <GripVertical size={22} />
      </button>

      <span className="sortable-exercise-name">
        {index + 1}. {name}
      </span>

      <button
        type="button"
        className="icon-button danger-button"
        aria-label={`Quitar ${name}`}
        onClick={onRemove}
      >
        <X size={18} />
      </button>
    </div>
  );
}

interface SortableExerciseListProps {
  exerciseIds: string[];
  exercises: Exercise[];
  onReorder: (exerciseIds: string[]) => void;
  onRemove: (exerciseId: string) => void;
}

const sensors = [
  PointerSensor.configure({
    activationConstraints(event) {
      if (event.pointerType === 'touch') {
        return [
          new PointerActivationConstraints.Delay({
            value: 200,
            tolerance: 8,
          }),
        ];
      }

      return [
        new PointerActivationConstraints.Distance({
          value: 5,
        }),
      ];
    },
  }),

  KeyboardSensor,
];

export default function SortableExerciseList({
  exerciseIds,
  exercises,
  onReorder,
  onRemove,
}: SortableExerciseListProps) {

  return (
    <DragDropProvider
      sensors={sensors}
      onDragEnd={event => {

        if (event.canceled) {
          return;
        }

        const { source } = event.operation;

        if (!isSortable(source)) {
          return;
        }

        const { initialIndex, index } = source;

        if (
          initialIndex === index ||
          initialIndex < 0 ||
          index < 0 ||
          initialIndex >= exerciseIds.length ||
          index >= exerciseIds.length
        ) {
          return;
        }

        const reordered = [...exerciseIds];

        const [movedExercise] = reordered.splice(
          initialIndex,
          1
        );

        if (!movedExercise) {
          return;
        }

        reordered.splice(index, 0, movedExercise);

        onReorder(reordered);
      }}
    >
      <div className="routine-exercises">

        {exerciseIds.map((id, index) => {

          const exercise = exercises.find(
            item => item.id === id
          );

          return (
            <SortableExercise
              key={id}
              id={id}
              index={index}
              name={
                exercise?.name ??
                'Ejercicio no disponible'
              }
              onRemove={() => onRemove(id)}
            />
          );
        })}

      </div>
    </DragDropProvider>
  );
}