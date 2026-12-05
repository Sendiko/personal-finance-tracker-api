import { IBudgetRepository } from "../../src/application/interfaces/IBudgetRepository";
import { Budget } from "../../src/domain/entities/Budget";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryBudgetRepository implements IBudgetRepository {
  constructor(private readonly store: InMemoryStore) {}

  async findAllByUserId(userId: string): Promise<Budget[]> {
    return Array.from(this.store.budgets.values())
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Budget | null> {
    const budget = this.store.budgets.get(id);
    return budget && budget.userId === userId ? budget : null;
  }

  async findActiveForDate(userId: string, date: string): Promise<Budget | null> {
    const active = Array.from(this.store.budgets.values())
      .filter((b) => b.userId === userId && b.startDate <= date && b.endDate >= date)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));

    return active[0] ?? null;
  }

  async create(budget: Budget): Promise<Budget> {
    const id = budget.id ?? this.store.nextId("budget");
    const persisted = Budget.reconstitute({
      id,
      amount: budget.amount,
      startDate: budget.startDate,
      endDate: budget.endDate,
      userId: budget.userId,
      walletId: budget.walletId,
      createdAt: budget.createdAt,
      updatedAt: budget.updatedAt,
    });
    this.store.budgets.set(id, persisted);
    return persisted;
  }

  async update(budget: Budget): Promise<Budget> {
    if (!budget.id || !this.store.budgets.has(budget.id)) {
      throw new NotFoundError("Budget not found.");
    }
    this.store.budgets.set(budget.id, budget);
    return budget;
  }

  async delete(id: string): Promise<void> {
    this.store.budgets.delete(id);
  }
}
