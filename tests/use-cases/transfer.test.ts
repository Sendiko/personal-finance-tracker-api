import { describe, expect, it } from "bun:test";
import { CreateTransferUseCase } from "../../src/application/use-cases/transfer/CreateTransferUseCase";
import { DeleteTransferUseCase } from "../../src/application/use-cases/transfer/DeleteTransferUseCase";
import { GetTransferUseCase } from "../../src/application/use-cases/transfer/GetTransferUseCase";
import { ListTransfersUseCase } from "../../src/application/use-cases/transfer/ListTransfersUseCase";
import { UpdateTransferUseCase } from "../../src/application/use-cases/transfer/UpdateTransferUseCase";
import { Wallet } from "../../src/domain/entities/Wallet";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryUnitOfWork } from "../fakes/InMemoryUnitOfWork";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";
import { SequentialIdGenerator } from "../fakes/SequentialIdGenerator";

describe("Transfer Use Cases", () => {
  async function setup() {
    const store = new InMemoryStore();
    const walletRepo = new InMemoryWalletRepository(store);
    const txRepo = new InMemoryTransactionRepository(store);
    const uow = new InMemoryUnitOfWork();
    const idGen = new SequentialIdGenerator();

    const w1 = await walletRepo.create(
      Wallet.create({
        name: "Bank",
        purpose: "Main",
        type: "card",
        balance: 1000,
        userId: "user-1",
      })
    );
    const w2 = await walletRepo.create(
      Wallet.create({
        name: "Cash",
        purpose: "Wallet",
        type: "cash",
        balance: 200,
        userId: "user-1",
      })
    );
    const w3 = await walletRepo.create(
      Wallet.create({
        name: "E-Money",
        purpose: "Transport",
        type: "e-money",
        balance: 100,
        userId: "user-1",
      })
    );

    return { walletRepo, txRepo, uow, idGen, w1, w2, w3 };
  }

  it("creates, lists, gets, updates (including wallet swaps), and deletes transfers atomically", async () => {
    const { walletRepo, txRepo, uow, idGen, w1, w2, w3 } = await setup();
    const createTransfer = new CreateTransferUseCase(txRepo, walletRepo, uow, idGen);
    const listTransfers = new ListTransfersUseCase(txRepo);
    const getTransfer = new GetTransferUseCase(txRepo);
    const updateTransfer = new UpdateTransferUseCase(txRepo, walletRepo, uow);
    const deleteTransfer = new DeleteTransferUseCase(txRepo, walletRepo, uow);

    await expect(
      createTransfer.execute({
        userId: "user-1",
        amount: 100,
        sourceWalletId: w1.id!,
        destinationWalletId: w1.id!,
        categoryId: "cat-1",
      })
    ).rejects.toThrow(ValidationError);

    const created = await createTransfer.execute({
      userId: "user-1",
      name: "ATM Withdrawal",
      amount: 300,
      sourceWalletId: w1.id!,
      destinationWalletId: w2.id!,
      categoryId: "cat-1",
    });

    expect((await walletRepo.findById(w1.id!))?.balance).toBe(700);
    expect((await walletRepo.findById(w2.id!))?.balance).toBe(500);
    expect(await listTransfers.execute("user-1")).toHaveLength(1);

    const fetched = await getTransfer.execute({
      transferId: created.transferId,
      userId: "user-1",
    });
    expect(fetched.amount).toBe(300);

    // Swap destination w2 -> w3 and change amount 300 -> 150
    // Old reversed: w1=1000, w2=200. New applied: w1=850, w3=250.
    const updated = await updateTransfer.execute({
      transferId: created.transferId,
      userId: "user-1",
      amount: 150,
      destinationWalletId: w3.id!,
    });
    expect(updated.amount).toBe(150);
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(850);
    expect((await walletRepo.findById(w2.id!))?.balance).toBe(200);
    expect((await walletRepo.findById(w3.id!))?.balance).toBe(250);

    await deleteTransfer.execute({
      transferId: created.transferId,
      userId: "user-1",
    });
    expect((await walletRepo.findById(w1.id!))?.balance).toBe(1000);
    expect((await walletRepo.findById(w3.id!))?.balance).toBe(100);
    await expect(
      getTransfer.execute({ transferId: created.transferId, userId: "user-1" })
    ).rejects.toThrow(NotFoundError);
  });
});
