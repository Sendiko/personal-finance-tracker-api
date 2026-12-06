import { describe, expect, it } from "bun:test";
import { ChangePasswordUseCase } from "../../src/application/use-cases/user/ChangePasswordUseCase";
import { DeleteUserUseCase } from "../../src/application/use-cases/user/DeleteUserUseCase";
import { GetUserByEmailUseCase } from "../../src/application/use-cases/user/GetUserByEmailUseCase";
import { GetUserByIdUseCase } from "../../src/application/use-cases/user/GetUserByIdUseCase";
import { GetUserStatisticsUseCase } from "../../src/application/use-cases/user/GetUserStatisticsUseCase";
import { LoginUserUseCase } from "../../src/application/use-cases/user/LoginUserUseCase";
import { RegisterUserUseCase } from "../../src/application/use-cases/user/RegisterUserUseCase";
import { UpdateUserUseCase } from "../../src/application/use-cases/user/UpdateUserUseCase";
import { Transaction } from "../../src/domain/entities/Transaction";
import { Wallet } from "../../src/domain/entities/Wallet";
import { ConflictError } from "../../src/domain/errors/ConflictError";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { UnauthorizedError } from "../../src/domain/errors/UnauthorizedError";
import { FakePasswordHasher } from "../fakes/FakePasswordHasher";
import { FakeTokenService } from "../fakes/FakeTokenService";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryUserRepository } from "../fakes/InMemoryUserRepository";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";

describe("User Use Cases", () => {
  function setup() {
    const store = new InMemoryStore();
    const userRepo = new InMemoryUserRepository(store);
    const walletRepo = new InMemoryWalletRepository(store);
    const txRepo = new InMemoryTransactionRepository(store);
    const hasher = new FakePasswordHasher();
    const tokenService = new FakeTokenService();

    return { store, userRepo, walletRepo, txRepo, hasher, tokenService };
  }

  it("registers, prevents duplicate emails, and logs in via name or email", async () => {
    const { userRepo, hasher, tokenService } = setup();
    const register = new RegisterUserUseCase(userRepo, hasher);
    const login = new LoginUserUseCase(userRepo, hasher, tokenService);

    const created = await register.execute({
      name: "Sendiko",
      email: "sendiko@example.com",
      password: "secret",
    });
    expect(created.email).toBe("sendiko@example.com");
    expect((created as unknown as Record<string, unknown>).password).toBeUndefined();

    await expect(
      register.execute({
        name: "Other",
        email: "sendiko@example.com",
        password: "secret",
      })
    ).rejects.toThrow(ConflictError);

    const loggedInByName = await login.execute({ name: "Sendiko", password: "secret" });
    expect(loggedInByName.token).toBeTruthy();

    const loggedInByEmail = await login.execute({
      email: "sendiko@example.com",
      password: "secret",
    });
    expect(loggedInByEmail.token).not.toBe(loggedInByName.token);

    await expect(
      login.execute({ name: "Sendiko", password: "wrong" })
    ).rejects.toThrow(UnauthorizedError);
  });

  it("fetches by email/id, updates, changes password, computes statistics, and deletes user", async () => {
    const { userRepo, walletRepo, txRepo, hasher } = setup();
    const register = new RegisterUserUseCase(userRepo, hasher);
    const created = await register.execute({
      name: "Alice",
      email: "alice@example.com",
      password: "pw1",
    });

    const byEmail = await new GetUserByEmailUseCase(userRepo).execute("alice@example.com");
    expect(byEmail.id).toBe(created.id);

    await walletRepo.create(
      Wallet.create({
        name: "Main",
        purpose: "Daily",
        type: "cash",
        balance: 500,
        userId: created.id,
      })
    );

    await txRepo.create(
      Transaction.create({
        merchant: "Coffee",
        amount: 25,
        type: "expense",
        isTransfer: false,
        categoryId: "cat-1",
        userId: created.id,
        walletId: "wallet-1",
      })
    );
    await txRepo.create(
      Transaction.create({
        merchant: "Transfer",
        amount: 100,
        type: "expense",
        isTransfer: true,
        transferId: "tr-1",
        categoryId: "cat-1",
        userId: created.id,
        walletId: "wallet-1",
      })
    );

    const fullUser = await new GetUserByIdUseCase(userRepo).execute(created.id);
    expect(fullUser.wallets).toHaveLength(1);

    const stats = await new GetUserStatisticsUseCase(
      userRepo,
      walletRepo,
      txRepo
    ).execute(created.id);
    expect(stats.wallets).toHaveLength(1);
    expect(stats.transactions.count).toBe(1);

    const updated = await new UpdateUserUseCase(userRepo, hasher).execute({
      userId: created.id,
      name: "Alice Updated",
    });
    expect(updated.name).toBe("Alice Updated");

    await new ChangePasswordUseCase(userRepo, hasher).execute({
      userId: created.id,
      password: "pw2",
    });
    const storedAfterPw = await userRepo.findById(created.id);
    expect(storedAfterPw?.passwordHash).toBe("hashed:pw2");

    await new DeleteUserUseCase(userRepo).execute(created.id);
    await expect(new GetUserByIdUseCase(userRepo).execute(created.id)).rejects.toThrow(
      NotFoundError
    );
  });
});
