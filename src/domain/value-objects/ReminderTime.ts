import { ValidationError } from "../errors/ValidationError";

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidReminderTime(value: unknown): value is string {
  return typeof value === "string" && TIME_PATTERN.test(value.trim());
}

export function validateReminderTime(value: unknown, fieldName = "Reminder time"): string {
  if (typeof value !== "string" || !TIME_PATTERN.test(value.trim())) {
    throw new ValidationError(`${fieldName} must be in HH:mm 24-hour format (e.g. 08:00).`);
  }
  return value.trim();
}
