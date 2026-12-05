import { Budget } from "../../domain/entities/Budget";
import { Category } from "../../domain/entities/Category";
import { User } from "../../domain/entities/User";
import { Wallet } from "../../domain/entities/Wallet";

export interface UserWithRelations {
  user: User;
  wallets: Wallet[];
  categories: Category[];
  budgets: Budget[];
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByIdWithRelations(id: string): Promise<UserWithRelations | null>;
  findByEmail(email: string): Promise<User | null>;
  findByName(name: string): Promise<User | null>;
  findByToken(token: string): Promise<User | null>;
  create(user: User): Promise<User>;
  update(user: User): Promise<User>;
  delete(id: string): Promise<void>;
}
