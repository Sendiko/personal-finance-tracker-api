import {
  ITransactionRepository,
  NonTransferTransactionsResult,
  TransactionListFilter,
  TransactionWithRelations,
} from "../../src/application/interfaces/ITransactionRepository";
import { ITransactionContext } from "../../src/application/interfaces/IUnitOfWork";
import { Transaction } from "../../src/domain/entities/Transaction";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryTransactionRepository implements ITransactionRepository {
  constructor(private readonly store: InMemoryStore) {}

  private withRelations(tx: Transaction): TransactionWithRelations {
    return {
      transaction: tx,
      wallet: this.store.wallets.get(tx.walletId) ?? null,
      category: this.store.categories.get(tx.categoryId) ?? null,
    };
  }

  async findAllByFilter(
    filter: TransactionListFilter
  ): Promise<TransactionWithRelations[]> {
    return Array.from(this.store.transactions.values())
      .filter((tx) => {
        if (tx.deletedAt !== null) return false;
        if (tx.userId !== filter.userId) return false;
        if (filter.startDate && tx.createdAt < filter.startDate) return false;
        if (filter.endDate && tx.createdAt > filter.endDate) return false;
        if (filter.types && filter.types.length > 0 && !filter.types.includes(tx.type)) {
          return false;
        }
        if (filter.isTransfer !== undefined && tx.isTransfer !== filter.isTransfer) {
          return false;
        }
        if (filter.walletId !== undefined && tx.walletId !== filter.walletId) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((tx) => this.withRelations(tx));
  }

  async findById(id: string, _tx?: ITransactionContext): Promise<Transaction | null> {
    const tx = this.store.transactions.get(id);
    return tx && tx.deletedAt === null ? tx : null;
  }

  async findByIdWithRelations(id: string): Promise<TransactionWithRelations | null> {
    const tx = await this.findById(id);
    return tx ? this.withRelations(tx) : null;
  }

  async findTransferTransactionsByUserId(
    userId: string
  ): Promise<TransactionWithRelations[]> {
    return this.findAllByFilter({ userId, isTransfer: true });
  }

  async findTransferPair(
    userId: string,
    transferId: string,
    _tx?: ITransactionContext
  ): Promise<{
    source: TransactionWithRelations;
    destination: TransactionWithRelations;
  } | null> {
    const matches = Array.from(this.store.transactions.values()).filter(
      (tx) =>
        tx.deletedAt === null &&
        tx.userId === userId &&
        tx.isTransfer &&
        tx.transferId === transferId
    );
    const source = matches.find((tx) => tx.type === "expense");
    const destination = matches.find((tx) => tx.type === "income");
    if (!source || !destination) return null;

    return {
      source: this.withRelations(source),
      destination: this.withRelations(destination),
    };
  }

  async findNonTransferByUserId(
    userId: string
  ): Promise<NonTransferTransactionsResult> {
    const rows = Array.from(this.store.transactions.values()).filter(
      (tx) => tx.deletedAt === null && tx.userId === userId && !tx.isTransfer
    );
    return { count: rows.length, rows };
  }

  async sumExpensesInPeriod(params: {
    userId: string;
    start: Date;
    endExclusive: Date;
    walletId?: string | null;
  }): Promise<number> {
    return Array.from(this.store.transactions.values())
      .filter((tx) => {
        if (tx.deletedAt !== null) return false;
        if (tx.userId !== params.userId) return false;
        if (tx.type !== "expense" || tx.isTransfer) return false;
        if (params.walletId && tx.walletId !== params.walletId) return false;
        return tx.createdAt >= params.start && tx.createdAt < params.endExclusive;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  async create(txEntity: Transaction, _tx?: ITransactionContext): Promise<Transaction> {
    const id = txEntity.id ?? this.store.nextId("tx");
    const persisted = Transaction.reconstitute({
      id,
      merchant: txEntity.merchant,
      description: txEntity.description,
      amount: txEntity.amount,
      type: txEntity.type,
      isTransfer: txEntity.isTransfer,
      transferId: txEntity.transferId,
      categoryId: txEntity.categoryId,
      userId: txEntity.userId,
      walletId: txEntity.walletId,
      createdAt: txEntity.createdAt,
      updatedAt: txEntity.updatedAt,
      deletedAt: null,
    });
    this.store.transactions.set(id, persisted);
    return persisted;
  }

  async update(txEntity: Transaction, _tx?: ITransactionContext): Promise<Transaction> {
    if (!txEntity.id || !this.store.transactions.has(txEntity.id)) {
      throw new NotFoundError("Transaction not found.");
    }
    this.store.transactions.set(txEntity.id, txEntity);
    return txEntity;
  }

  async softDelete(id: string, _tx?: ITransactionContext): Promise<void> {
    const existing = this.store.transactions.get(id);
    if (!existing) return;
    this.store.transactions.set(
      id,
      Transaction.reconstitute({
        id: existing.id,
        merchant: existing.merchant,
        description: existing.description,
        amount: existing.amount,
        type: existing.type,
        isTransfer: existing.isTransfer,
        transferId: existing.transferId,
        categoryId: existing.categoryId,
        userId: existing.userId,
        walletId: existing.walletId,
        createdAt: existing.createdAt,
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
    );
  }

  async softDeleteByWalletId(walletId: string, tx?: ITransactionContext): Promise<void> {
    for (const item of Array.from(this.store.transactions.values())) {
      if (item.walletId === walletId && item.deletedAt === null) {
        await this.softDelete(item.id!, tx);
      }
    }
  }
}
