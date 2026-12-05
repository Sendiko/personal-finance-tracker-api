import { ValidationError } from "../errors/ValidationError";
import { Email } from "../value-objects/Email";

export interface UserProps {
  id?: string;
  name: string;
  email: Email;
  passwordHash: string;
  token?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateUserProps {
  id?: string;
  name: string;
  email: string;
  passwordHash: string;
  token?: string | null;
}

export class User {
  public readonly id?: string;
  public readonly name: string;
  public readonly email: Email;
  public readonly passwordHash: string;
  public readonly token: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.token = props.token ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: CreateUserProps): User {
    if (typeof props.name !== "string" || props.name.trim().length < 1) {
      throw new ValidationError("Name is required.");
    }
    if (typeof props.passwordHash !== "string" || props.passwordHash.length === 0) {
      throw new ValidationError("Password hash is required.");
    }

    const email = Email.create(props.email);
    return new User({
      id: props.id,
      name: props.name.trim(),
      email,
      passwordHash: props.passwordHash,
      token: props.token ?? null,
    });
  }

  static reconstitute(props: UserProps): User {
    return new User(props);
  }

  withUpdates(updates: { name?: string; email?: string; passwordHash?: string }): User {
    const nextName = updates.name !== undefined ? updates.name : this.name;
    const nextEmail = updates.email !== undefined ? Email.create(updates.email) : this.email;
    const nextPasswordHash =
      updates.passwordHash !== undefined ? updates.passwordHash : this.passwordHash;

    if (typeof nextName !== "string" || nextName.trim().length < 1) {
      throw new ValidationError("Name is required.");
    }

    return new User({
      id: this.id,
      name: nextName.trim(),
      email: nextEmail,
      passwordHash: nextPasswordHash,
      token: this.token,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  withToken(token: string | null): User {
    return new User({
      id: this.id,
      name: this.name,
      email: this.email,
      passwordHash: this.passwordHash,
      token,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  withPasswordHash(passwordHash: string): User {
    if (!passwordHash) {
      throw new ValidationError("Password hash is required.");
    }
    return new User({
      id: this.id,
      name: this.name,
      email: this.email,
      passwordHash,
      token: this.token,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }
}
