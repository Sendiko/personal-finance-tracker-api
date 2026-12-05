import { ValidationError } from "../errors/ValidationError";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDateOnly(date: unknown): date is string {
  if (typeof date !== "string" || !DATE_ONLY_PATTERN.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
}

export function getTodayDateOnly(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function addDays(dateOnly: string, days: number): string {
  const result = new Date(`${dateOnly}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function getInclusiveDaysBetween(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00.000Z`).getTime();
  const end = new Date(`${endDate}T00:00:00.000Z`).getTime();
  return Math.floor((end - start) / 86400000) + 1;
}

export function toUtcStartOfDay(dateOnly: string): Date {
  return new Date(`${dateOnly}T00:00:00.000Z`);
}

export function parseOptionalDate(rawDate: unknown): Date | undefined {
  if (rawDate === undefined || rawDate === null || rawDate === "") {
    return undefined;
  }

  if (typeof rawDate !== "string" && typeof rawDate !== "number" && !(rawDate instanceof Date)) {
    throw new ValidationError("Invalid date. Use a valid date.");
  }

  const parsedDate = new Date(rawDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ValidationError("Invalid date. Use a valid date.");
  }

  return parsedDate;
}
