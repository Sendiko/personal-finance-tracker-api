import { describe, expect, it } from "bun:test";
import { CreateBudgetUseCase } from "../../src/application/use-cases/budget/CreateBudgetUseCase";
import { DeleteBudgetUseCase } from "../../src/application/use-cases/budget/DeleteBudgetUseCase";
import { GetBudgetUseCase } from "../../src/application/use-cases/budget/GetBudgetUseCase";
import { GetTodayBudgetUseCase } from "../../src/application/use-cases/budget/GetTodayBudgetUseCase";
import { ListBudgetsUseCase } from "../../src/application/use-cases/budget/ListBudgetsUseCase";
import { UpdateBudgetUseCase } from "../../src/application/use-cases/budget/UpdateBudgetUseCase";
import { Transaction } from "../../src/domain/entities/Transaction";
import { Wallet } from "../../src/domain/entities/Wallet";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { InMemoryBudgetRepository } from "../fakes/InMemoryBudgetRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";

describe("Budget Use Cases", () => {
  async function setup() {
    const store = new InMemoryStore();
    const budgetRepo = new InMemoryBudgetRepository(store);
    const walletRepo = new InMemoryWalletRepository(store);
    const txRepo = new InMemoryTransactionRepository(store);

    const w1 = await walletRepo.create(
      Wallet.create({
        name: "Cash",
        purpose: "Daily",
        type: "cash",
        balance: 5000,
        userId: "user-1",
      })
    );
    const w2 = await walletRepo.create(
      Wallet.create({
        name: "Card",
        purpose: "Bills",
        type: "card",
        balance: 5000,
        userId: "user-1",
      })
    );

    return { budgetRepo, walletRepo, txRepo, w1, w2 };
  }

  it("supports general and wallet-scoped budgets, today summary, updates, and deletion", async () => {
    const { budgetRepo, walletRepo, txRepo, w1, w2 } = await setup();
    const createBudget = new CreateBudgetUseCase(budgetRepo, walletRepo, txRepo);
    const listBudgets = new ListBudgetsUseCase(budgetRepo, txRepo);
    const getBudget = new GetBudgetUseCase(budgetRepo, txRepo);
    const getTodayBudget = new GetTodayBudgetUseCase(budgetRepo, txRepo);
    const updateBudget = new UpdateBudgetUseCase(budgetRepo, walletRepo, txRepo);
    const deleteBudget = new DeleteBudgetUseCase(budgetRepo);

    // Expenses: 200 on w1, 100 on w2 on 2026-11-05, plus 50 transfer (must be excluded!)
    await txRepo.create(
      Transaction.create({
        merchant: "Lunch",
        amount: 200,
        type: "expense",
        isTransfer: false,
        categoryId: "cat-1",
        userId: "user-1",
        walletId: w1.id!,
        createdAt: new Date("2026-11-05T10:00:00.000Z"),
      })
    );
    await txRepo.create(
      Transaction.create({
        merchant: "Bill",
        amount: 100,
        type: "expense",
        isTransfer: false,
        categoryId: "cat-1",
        userId: "user-1",
        walletId: w2.id!,
        createdAt: new Date("2026-11-05T11:00:00.000Z"),
      })
    );
    await txRepo.create(
      Transaction.create({
        merchant: "Transfer",
        amount: 50,
        type: "expense",
        isTransfer: true,
        transferId: "tr-1",
        categoryId: "cat-1",
        userId: "user-1",
        walletId: w1.id!,
        createdAt: new Date("2026-11-05T12:00:00.000Z"),
      })
    );

    await expect(
      createBudget.execute({
        userId: "user-1",
        amount: 1000,
        startDate: "2026-11-01",
        endDate: "2026-11-10",
        walletId: "non-existent",
      })
    ).rejects.toThrow(ValidationError);

    const scopedBudget = await createBudget.execute({
      userId: "user-1",
      amount: 1000,
      startDate: "2026-11-01",
      endDate: "2026-11-10",
      walletId: w1.id!,
    });

    const todaySummary = await getTodayBudget.execute({
      userId: "user-1",
      today: "2026-11-05",
    });
    expect(todaySummary.spent).toBe(200);
    expect(todaySummary.spentToday).toBe(200);
    expect(todaySummary.remainingAmount).toBe(800);

    // Clear walletId to cover all wallets
    const unscoped = await updateBudget.execute({
      id: scopedBudget.id,
      userId: "user-1",
      walletId: null,
    });
    expect(unscoped.walletId).toBeNull();

    const todayUnscoped = await getTodayBudget.execute({
      userId: "user-1",
      today: "2026-11-05",
    });
    expect(todayUnscoped.spent).toBe(300);

    expect(await listBudgets.execute("user-1")).toHaveLength(1);
    expect((await getBudget.execute({ id: scopedBudget.id, userId: "user-1" })).id).toBe(
      scopedBudget.id
    );

    await deleteBudget.execute({ id: scopedBudget.id, userId: "user-1" });
    await expect(
      getBudget.execute({ id: scopedBudget.id, userId: "user-1" })
    ).rejects.toThrow(NotFoundError);
  });
});
