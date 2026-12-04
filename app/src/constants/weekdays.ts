import type { Weekday } from '../models/WeeklySchedule';

interface WeekdayOption {
  value: Weekday;
  label: string;
  shortLabel: string;
}

export const weekdays: WeekdayOption[] = [
  { value: 1, label: 'Lunes', shortLabel: 'L' },
  { value: 2, label: 'Martes', shortLabel: 'M' },
  { value: 3, label: 'Miércoles', shortLabel: 'M' },
  { value: 4, label: 'Jueves', shortLabel: 'J' },
  { value: 5, label: 'Viernes', shortLabel: 'V' },
  { value: 6, label: 'Sábado', shortLabel: 'S' },
  { value: 7, label: 'Domingo', shortLabel: 'D' },
];