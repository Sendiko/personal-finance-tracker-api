import {
  IUserRepository,
  UserWithRelations,
} from "../../src/application/interfaces/IUserRepository";
import { User } from "../../src/domain/entities/User";
import { ConflictError } from "../../src/domain/errors/ConflictError";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryUserRepository implements IUserRepository {
  constructor(private readonly store: InMemoryStore) {}

  async findById(id: string): Promise<User | null> {
    return this.store.users.get(id) ?? null;
  }

  async findByIdWithRelations(id: string): Promise<UserWithRelations | null> {
    const user = this.store.users.get(id);
    if (!user) return null;

    return {
      user,
      wallets: Array.from(this.store.wallets.values()).filter((w) => w.userId === id),
      categories: Array.from(this.store.categories.values()).filter((c) => c.userId === id),
      budgets: Array.from(this.store.budgets.values()).filter((b) => b.userId === id),
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    for (const user of this.store.users.values()) {
      if (user.email.toString().toLowerCase() === email.toLowerCase()) {
        return user;
      }
    }
    return null;
  }

  async findByName(name: string): Promise<User | null> {
    for (const user of this.store.users.values()) {
      if (user.name === name) {
        return user;
      }
    }
    return null;
  }

  async findByToken(token: string): Promise<User | null> {
    for (const user of this.store.users.values()) {
      if (user.token === token) {
        return user;
      }
    }
    return null;
  }

  async create(user: User): Promise<User> {
    const existing = await this.findByEmail(user.email.toString());
    if (existing) {
      throw new ConflictError("Email is already registered.");
    }

    const id = user.id ?? this.store.nextId("user");
    const persisted = User.reconstitute({
      id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      token: user.token,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    this.store.users.set(id, persisted);
    return persisted;
  }

  async update(user: User): Promise<User> {
    if (!user.id || !this.store.users.has(user.id)) {
      throw new NotFoundError("User not found.");
    }
    this.store.users.set(user.id, user);
    return user;
  }

  async delete(id: string): Promise<void> {
    this.store.users.delete(id);
  }
}
