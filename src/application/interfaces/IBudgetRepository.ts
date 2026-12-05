import { Budget } from "../../domain/entities/Budget";

export interface IBudgetRepository {
  findAllByUserId(userId: string): Promise<Budget[]>;
  findByIdAndUserId(id: string, userId: string): Promise<Budget | null>;
  findActiveForDate(userId: string, date: string): Promise<Budget | null>;
  create(budget: Budget): Promise<Budget>;
  update(budget: Budget): Promise<Budget>;
  delete(id: string): Promise<void>;
}
