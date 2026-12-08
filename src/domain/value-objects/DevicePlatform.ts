import { ValidationError } from "../errors/ValidationError";

export const DEVICE_PLATFORMS = ["android", "ios", "web"] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export function isDevicePlatform(value: unknown): value is DevicePlatform {
  return typeof value === "string" && (DEVICE_PLATFORMS as readonly string[]).includes(value);
}

export function validateDevicePlatform(value: unknown): DevicePlatform {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : value;
  if (!isDevicePlatform(normalized)) {
    throw new ValidationError(
      `Invalid device platform. Must be one of: ${DEVICE_PLATFORMS.join(", ")}.`
    );
  }
  return normalized;
}
