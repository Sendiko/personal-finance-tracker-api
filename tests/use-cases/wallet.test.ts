import { describe, expect, it } from "bun:test";
import { CreateWalletUseCase } from "../../src/application/use-cases/wallet/CreateWalletUseCase";
import { DeleteWalletUseCase } from "../../src/application/use-cases/wallet/DeleteWalletUseCase";
import { GetWalletUseCase } from "../../src/application/use-cases/wallet/GetWalletUseCase";
import { ListWalletsUseCase } from "../../src/application/use-cases/wallet/ListWalletsUseCase";
import { UpdateWalletUseCase } from "../../src/application/use-cases/wallet/UpdateWalletUseCase";
import { Transaction } from "../../src/domain/entities/Transaction";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryUnitOfWork } from "../fakes/InMemoryUnitOfWork";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";

describe("Wallet Use Cases", () => {
  function setup() {
    const store = new InMemoryStore();
    const walletRepo = new InMemoryWalletRepository(store);
    const txRepo = new InMemoryTransactionRepository(store);
    const uow = new InMemoryUnitOfWork();
    return { store, walletRepo, txRepo, uow };
  }

  it("performs CRUD and cascades soft-delete to transactions while enforcing user ownership", async () => {
    const { walletRepo, txRepo, uow } = setup();
    const createWallet = new CreateWalletUseCase(walletRepo);
    const listWallets = new ListWalletsUseCase(walletRepo);
    const getWallet = new GetWalletUseCase(walletRepo);
    const updateWallet = new UpdateWalletUseCase(walletRepo);
    const deleteWallet = new DeleteWalletUseCase(walletRepo, txRepo, uow);

    const created = await createWallet.execute({
      userId: "user-1",
      name: "BCA",
      purpose: "Savings",
      type: "card",
      balance: 1000,
    });

    await txRepo.create(
      Transaction.create({
        merchant: "Lunch",
        amount: 50,
        type: "expense",
        categoryId: "cat-1",
        userId: "user-1",
        walletId: created.id,
      })
    );

    const list = await listWallets.execute("user-1");
    expect(list).toHaveLength(1);
    expect(list[0].transactions).toHaveLength(1);

    await expect(
      getWallet.execute({ id: created.id, userId: "user-2" })
    ).rejects.toThrow(NotFoundError);

    const updated = await updateWallet.execute({
      id: created.id,
      userId: "user-1",
      type: "e-money",
    });
    expect(updated.type).toBe("e-money");

    await deleteWallet.execute({ id: created.id, userId: "user-1" });
    expect(await listWallets.execute("user-1")).toHaveLength(0);
    expect(
      await txRepo.findAllByFilter({ userId: "user-1" })
    ).toHaveLength(0);
  });
});
