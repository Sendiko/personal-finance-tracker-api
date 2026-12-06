import { describe, expect, it } from "bun:test";
import { GetSpendingAnalysisUseCase } from "../../src/application/use-cases/analysis/GetSpendingAnalysisUseCase";
import { Category } from "../../src/domain/entities/Category";
import { Transaction } from "../../src/domain/entities/Transaction";
import { InMemoryCategoryRepository } from "../fakes/InMemoryCategoryRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";

describe("GetSpendingAnalysisUseCase", () => {
  it("computes category breakdown, percentages, 6-month history, and MoM percentage", async () => {
    const store = new InMemoryStore();
    const txRepo = new InMemoryTransactionRepository(store);
    const catRepo = new InMemoryCategoryRepository(store);

    const food = await catRepo.create(
      Category.create({
        name: "Food",
        budget: 1000,
        color: "#10B981",
        icon: "restaurant",
        userId: "user-1",
      })
    );
    const transport = await catRepo.create(
      Category.create({
        name: "Transport",
        budget: 500,
        color: "#3B82F6",
        icon: "directions_car",
        userId: "user-1",
      })
    );

    const now = new Date(2026, 8, 15, 12, 0, 0); // Sep 15, 2026

    // Current month (SEP): 600 Food, 200 Transport -> total 800
    await txRepo.create(
      Transaction.create({
        merchant: "Groceries",
        amount: 600,
        type: "expense",
        categoryId: food.id!,
        userId: "user-1",
        walletId: "w-1",
        createdAt: new Date(2026, 8, 5, 10, 0, 0),
      })
    );
    await txRepo.create(
      Transaction.create({
        merchant: "Train",
        amount: 200,
        type: "expense",
        categoryId: transport.id!,
        userId: "user-1",
        walletId: "w-1",
        createdAt: new Date(2026, 8, 10, 10, 0, 0),
      })
    );
    // Transfer & income must be ignored
    await txRepo.create(
      Transaction.create({
        merchant: "Transfer",
        amount: 500,
        type: "expense",
        isTransfer: true,
        transferId: "tr-1",
        categoryId: food.id!,
        userId: "user-1",
        walletId: "w-1",
        createdAt: new Date(2026, 8, 10, 10, 0, 0),
      })
    );
    await txRepo.create(
      Transaction.create({
        merchant: "Salary",
        amount: 5000,
        type: "income",
        categoryId: food.id!,
        userId: "user-1",
        walletId: "w-1",
        createdAt: new Date(2026, 8, 1, 10, 0, 0),
      })
    );

    // Previous month (AUG): 1000
    await txRepo.create(
      Transaction.create({
        merchant: "Aug Food",
        amount: 1000,
        type: "expense",
        categoryId: food.id!,
        userId: "user-1",
        walletId: "w-1",
        createdAt: new Date(2026, 7, 12, 10, 0, 0),
      })
    );

    const useCase = new GetSpendingAnalysisUseCase(txRepo, catRepo);
    const result = await useCase.execute({
      userId: "user-1",
      range: "month",
      now,
    });

    expect(result.totalSpending).toBe(800);
    expect(result.categories).toHaveLength(2);
    expect(result.categories[0].name).toBe("Food");
    expect(result.categories[0].percentageOfTotal).toBe(75);
    expect(result.categories[0].percentageOfBudget).toBe(60);
    expect(result.categories[1].name).toBe("Transport");
    expect(result.categories[1].percentageOfTotal).toBe(25);
    expect(result.categories[1].percentageOfBudget).toBe(40);

    expect(result.history.months).toEqual([
      { month: "APR", amount: 0 },
      { month: "MAY", amount: 0 },
      { month: "JUN", amount: 0 },
      { month: "JUL", amount: 0 },
      { month: "AUG", amount: 1000 },
      { month: "SEP", amount: 800 },
    ]);
    expect(result.history.momChangePercentage).toBe(-20);
  });
});
