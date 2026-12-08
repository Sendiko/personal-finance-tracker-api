import { ValidationError } from "../errors/ValidationError";

export const DEFAULT_TIMEZONE = "Asia/Jakarta";

export function isValidTimezone(value: unknown): value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return false;
  }
  try {
    Intl.DateTimeFormat("en-US", { timeZone: value.trim() });
    return true;
  } catch {
    return false;
  }
}

export function validateTimezone(value: unknown): string {
  if (!isValidTimezone(value)) {
    throw new ValidationError(
      "Invalid timezone. Must be a valid IANA timezone (e.g. Asia/Jakarta, UTC, America/New_York)."
    );
  }
  return value.trim();
}

export interface LocalDateTimeParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  dateString: string; // YYYY-MM-DD
  monthString: string; // YYYY-MM
  timeString: string; // HH:mm
}

export function getLocalDateTimeParts(date: Date, timeZone: string): LocalDateTimeParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  const hh = String(hour).padStart(2, "0");
  const min = String(minute).padStart(2, "0");

  return {
    year,
    month,
    day,
    hour,
    minute,
    dateString: `${year}-${mm}-${dd}`,
    monthString: `${year}-${mm}`,
    timeString: `${hh}:${min}`,
  };
}
