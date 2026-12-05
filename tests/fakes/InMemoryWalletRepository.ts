import { ITransactionContext } from "../../src/application/interfaces/IUnitOfWork";
import {
  IWalletRepository,
  WalletWithTransactions,
} from "../../src/application/interfaces/IWalletRepository";
import { Wallet } from "../../src/domain/entities/Wallet";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryWalletRepository implements IWalletRepository {
  constructor(private readonly store: InMemoryStore) {}

  async findAllByUserId(userId: string): Promise<WalletWithTransactions[]> {
    return Array.from(this.store.wallets.values())
      .filter((w) => w.userId === userId)
      .map((wallet) => ({
        wallet,
        transactions: Array.from(this.store.transactions.values()).filter(
          (tx) => tx.walletId === wallet.id && tx.deletedAt === null
        ),
      }));
  }

  async findById(id: string, _tx?: ITransactionContext): Promise<Wallet | null> {
    return this.store.wallets.get(id) ?? null;
  }

  async findByIdWithTransactions(id: string): Promise<WalletWithTransactions | null> {
    const wallet = this.store.wallets.get(id);
    if (!wallet) return null;

    return {
      wallet,
      transactions: Array.from(this.store.transactions.values()).filter(
        (tx) => tx.walletId === id && tx.deletedAt === null
      ),
    };
  }

  async findByIdsForUpdate(
    userId: string,
    ids: string[],
    _tx: ITransactionContext
  ): Promise<Wallet[]> {
    return Array.from(this.store.wallets.values()).filter(
      (w) => w.userId === userId && ids.includes(w.id!)
    );
  }

  async create(wallet: Wallet): Promise<Wallet> {
    const id = wallet.id ?? this.store.nextId("wallet");
    const persisted = Wallet.reconstitute({
      id,
      name: wallet.name,
      purpose: wallet.purpose,
      type: wallet.type,
      balance: wallet.balance,
      walletNumber: wallet.walletNumber,
      userId: wallet.userId,
      createdAt: wallet.createdAt,
      updatedAt: wallet.updatedAt,
    });
    this.store.wallets.set(id, persisted);
    return persisted;
  }

  async update(wallet: Wallet, _tx?: ITransactionContext): Promise<Wallet> {
    if (!wallet.id || !this.store.wallets.has(wallet.id)) {
      throw new NotFoundError("Wallet not found.");
    }
    this.store.wallets.set(wallet.id, wallet);
    return wallet;
  }

  async delete(id: string, _tx?: ITransactionContext): Promise<void> {
    this.store.wallets.delete(id);
  }
}
