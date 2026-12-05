import { ValidationError } from "../errors/ValidationError";

export const CATEGORY_ICON_KEYS = [
  "restaurant",
  "local_cafe",
  "local_bar",
  "fastfood",
  "shopping_cart",
  "directions_car",
  "directions_bus",
  "local_taxi",
  "flight",
  "two_wheeler",
  "home",
  "bolt",
  "water_drop",
  "wifi",
  "phone_android",
  "build",
  "shopping_bag",
  "devices",
  "chair",
  "card_giftcard",
  "pets",
  "medical_services",
  "medication",
  "fitness_center",
  "spa",
  "movie",
  "sports_esports",
  "music_note",
  "luggage",
  "school",
  "child_care",
  "payments",
  "work",
  "trending_up",
  "savings",
  "account_balance",
  "credit_card",
  "redeem",
  "swap_horiz",
  "category",
] as const;

export type CategoryIcon = (typeof CATEGORY_ICON_KEYS)[number];

export const DEFAULT_CATEGORY_ICON: CategoryIcon = "category";

export function isCategoryIcon(value: unknown): value is CategoryIcon {
  return typeof value === "string" && (CATEGORY_ICON_KEYS as readonly string[]).includes(value);
}

export function assertCategoryIcon(value: unknown): CategoryIcon {
  if (!isCategoryIcon(value)) {
    throw new ValidationError("Invalid category icon.");
  }
  return value;
}
