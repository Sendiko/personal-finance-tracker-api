import { ValidationError } from "../errors/ValidationError";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Email {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(raw: unknown): Email {
    if (typeof raw !== "string" || raw.trim().length === 0) {
      throw new ValidationError("Email is required.");
    }

    const normalized = raw.trim();
    if (!EMAIL_REGEX.test(normalized)) {
      throw new ValidationError("Invalid email format.");
    }

    return new Email(normalized);
  }

  static reconstitute(raw: string): Email {
    return new Email(raw);
  }

  toString(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value.toLowerCase() === other.value.toLowerCase();
  }
}
