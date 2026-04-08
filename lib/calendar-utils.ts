import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { DateRange } from "@/types/calendar";

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function toMonthKey(date: Date) {
  return format(date, "yyyy-MM");
}

export function parseDateSafe(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function buildMonthCells(date: Date) {
  const first = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
  const last = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });

  return eachDayOfInterval({ start: first, end: last });
}

export function normalizeRange(range: DateRange) {
  const start = parseDateSafe(range.start);
  const end = parseDateSafe(range.end);

  if (!start) {
    return { start: null, end: null };
  }

  if (!end) {
    return { start, end: start };
  }

  if (isAfter(start, end)) {
    return { start: end, end: start };
  }

  return { start, end };
}

export function rangeKey(range: DateRange) {
  const normalized = normalizeRange(range);
  const start = normalized.start;
  const end = normalized.end;

  if (!start) {
    return null;
  }

  return `${toDateKey(start)}__${toDateKey(end ?? start)}`;
}

export function includesDate(range: DateRange, day: Date) {
  const normalized = normalizeRange(range);

  if (!normalized.start || !normalized.end) {
    return false;
  }

  if (isSameDay(day, normalized.start) || isSameDay(day, normalized.end)) {
    return true;
  }

  return isAfter(day, normalized.start) && isBefore(day, normalized.end);
}
