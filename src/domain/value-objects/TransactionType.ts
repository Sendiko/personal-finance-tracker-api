import { ValidationError } from "../errors/ValidationError";

export const TRANSACTION_TYPES = ["income", "expense"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export function isTransactionType(value: unknown): value is TransactionType {
  return typeof value === "string" && (TRANSACTION_TYPES as readonly string[]).includes(value);
}

export function assertTransactionType(value: unknown): TransactionType {
  if (!isTransactionType(value)) {
    throw new ValidationError("Invalid type. Allowed values are income and expense.");
  }
  return value;
}
