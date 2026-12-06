import { describe, expect, it } from "bun:test";
import { CreateTransactionUseCase } from "../../src/application/use-cases/transaction/CreateTransactionUseCase";
import { DeleteTransactionUseCase } from "../../src/application/use-cases/transaction/DeleteTransactionUseCase";
import { GetTransactionUseCase } from "../../src/application/use-cases/transaction/GetTransactionUseCase";
import { ListTransactionsUseCase } from "../../src/application/use-cases/transaction/ListTransactionsUseCase";
import { UpdateTransactionUseCase } from "../../src/application/use-cases/transaction/UpdateTransactionUseCase";
import { Category } from "../../src/domain/entities/Category";
import { Wallet } from "../../src/domain/entities/Wallet";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { InMemoryCategoryRepository } from "../fakes/InMemoryCategoryRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryUnitOfWork } from "../fakes/InMemoryUnitOfWork";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";

describe("Transaction Use Cases", () => {
  async function setup() {
    const store = new InMemoryStore();
    const walletRepo = new InMemoryWalletRepository(store);
    const categoryRepo = new InMemoryCategoryRepository(store);
    const txRepo = new InMemoryTransactionRepository(store);
    const uow = new InMemoryUnitOfWork();

    const w1 = await walletRepo.create(
      Wallet.create({
        name: "Cash",
        purpose: "Daily",
        type: "cash",
        balance: 1000,
        userId: "user-1",
      })
    );
    const w2 = await walletRepo.create(
      Wallet.create({
        name: "Bank",
        purpose: "Savings",
        type: "card",
        balance: 500,
        userId: "user-1",
      })
    );
    const cat = await categoryRepo.create(
      Category.create({
        name: "Food",
        userId: "user-1",
      })
    );

    return { walletRepo, txRepo, uow, w1, w2, cat };
  }

  it("updates wallet balances accurately on create, delta update (amount/type/wallet), and delete reversal", async () => {
    const { walletRepo, txRepo, uow, w1, w2, cat } = await setup();
    const createTx = new CreateTransactionUseCase(txRepo, walletRepo, uow);
    const updateTx = new UpdateTransactionUseCase(txRepo, walletRepo, uow);
    const deleteTx = new DeleteTransactionUseCase(txRepo, walletRepo, uow);
    const getTx = new GetTransactionUseCase(txRepo);

    const created = await createTx.execute({
      userId: "user-1",
      merchant: "Dinner",
      description: "Team dinner at bistro",
      amount: 200,
      type: "expense",
      categoryId: cat.id!,
      walletId: w1.id!,
      date: "2026-11-10T10:00:00.000Z",
    });
    expect(created.merchant).toBe("Dinner");
    expect(created.description).toBe("Team dinner at bistro");
    expect(created.createdAt.toISOString()).toBe("2026-11-10T10:00:00.000Z");
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(800);

    // 2. Update same wallet amount 200 -> 350 expense -> w1 = 650
    const updated = await updateTx.execute({
      id: created.id,
      userId: "user-1",
      merchant: "Bistro Central",
      description: "Updated dinner note",
      amount: 350,
    });
    expect(updated.merchant).toBe("Bistro Central");
    expect(updated.description).toBe("Updated dinner note");
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(650);

    // 3. Switch type expense -> income AND move wallet w1 -> w2 (amount 350)
    // w1 reverts expense (+350 -> 1000), w2 applies income (+350 -> 850)
    await updateTx.execute({
      id: created.id,
      userId: "user-1",
      type: "income",
      walletId: w2.id!,
    });
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(1000);
    expect((await walletRepo.findById(w2.id!))?.balance).toBe(850);

    const fetched = await getTx.execute({ id: created.id, userId: "user-1" });
    expect(fetched.wallet?.id).toBe(w2.id);

    // 4. Delete income of 350 from w2 -> w2 reverts income (-350 -> 500)
    await deleteTx.execute({ id: created.id, userId: "user-1" });
    expect((await walletRepo.findById(w2.id!))?.balance).toBe(500);

    // 5. Create & delete expense restores balance cleanly
    const exp = await createTx.execute({
      userId: "user-1",
      merchant: "Taxi",
      amount: 120,
      type: "expense",
      categoryId: cat.id!,
      walletId: w1.id!,
    });
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(880);
    await deleteTx.execute({ id: exp.id, userId: "user-1" });
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(1000);
  });

  it("filters transactions by date range and type", async () => {
    const { walletRepo, txRepo, uow, w1, cat } = await setup();
    const createTx = new CreateTransactionUseCase(txRepo, walletRepo, uow);
    const listTx = new ListTransactionsUseCase(txRepo);

    await createTx.execute({
      userId: "user-1",
      merchant: "Salary",
      amount: 1000,
      type: "income",
      categoryId: cat.id!,
      walletId: w1.id!,
      date: "2026-11-05T12:00:00.000Z",
    });
    await createTx.execute({
      userId: "user-1",
      merchant: "Coffee",
      description: "Morning espresso",
      amount: 50,
      type: "expense",
      categoryId: cat.id!,
      walletId: w1.id!,
      date: "2026-11-15T12:00:00.000Z",
    });

    const expensesOnly = await listTx.execute({
      userId: "user-1",
      startDate: "2026-11-01",
      endDate: "2026-11-30",
      type: "expense",
    });
    expect(expensesOnly).toHaveLength(1);
    expect(expensesOnly[0].merchant).toBe("Coffee");
    expect(expensesOnly[0].description).toBe("Morning espresso");

    await expect(
      listTx.execute({
        userId: "user-1",
        startDate: "2026-11-20",
        endDate: "2026-11-01",
      })
    ).rejects.toThrow(ValidationError);

    await expect(
      listTx.execute({ userId: "user-1", type: "invalid" })
    ).rejects.toThrow(ValidationError);
  });
});
