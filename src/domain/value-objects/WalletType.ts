import { ValidationError } from "../errors/ValidationError";

export const WALLET_TYPES = ["card", "e-money", "cash"] as const;

export type WalletType = (typeof WALLET_TYPES)[number];

export function isWalletType(value: unknown): value is WalletType {
  return typeof value === "string" && (WALLET_TYPES as readonly string[]).includes(value);
}

export function assertWalletType(value: unknown): WalletType {
  if (!isWalletType(value)) {
    throw new ValidationError("Invalid wallet type. Allowed values are card, e-money, and cash.");
  }
  return value;
}
