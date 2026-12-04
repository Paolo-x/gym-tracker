import type { Weekday } from '../models/WeeklySchedule';

export function getWeekday(
  date: Date = new Date()
): Weekday {

  const day = date.getDay();

  return (day === 0 ? 7 : day) as Weekday;
}

export function getLocalDate(
  date: Date = new Date()
): string {

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function addDays(
  date: Date,
  days: number
): Date {

  const result = new Date(date.getTime());

  result.setDate(result.getDate() + days);

  return result;
}