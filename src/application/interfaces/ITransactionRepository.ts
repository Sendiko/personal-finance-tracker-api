import { Category } from "../../domain/entities/Category";
import { Transaction } from "../../domain/entities/Transaction";
import { Wallet } from "../../domain/entities/Wallet";
import { TransactionType } from "../../domain/value-objects/TransactionType";
import { ITransactionContext } from "./IUnitOfWork";

export interface TransactionWithRelations {
  transaction: Transaction;
  wallet: Wallet | null;
  category: Category | null;
}

export interface TransactionListFilter {
  userId: string;
  startDate?: Date;
  endDate?: Date;
  types?: TransactionType[];
  isTransfer?: boolean;
  walletId?: string;
}

export interface NonTransferTransactionsResult {
  count: number;
  rows: Transaction[];
}

export interface ITransactionRepository {
  findAllByFilter(filter: TransactionListFilter): Promise<TransactionWithRelations[]>;
  findById(id: string, tx?: ITransactionContext): Promise<Transaction | null>;
  findByIdWithRelations(id: string): Promise<TransactionWithRelations | null>;
  findTransferTransactionsByUserId(userId: string): Promise<TransactionWithRelations[]>;
  findTransferPair(
    userId: string,
    transferId: string,
    tx?: ITransactionContext
  ): Promise<{ source: TransactionWithRelations; destination: TransactionWithRelations } | null>;
  findNonTransferByUserId(userId: string): Promise<NonTransferTransactionsResult>;
  sumExpensesInPeriod(params: {
    userId: string;
    start: Date;
    endExclusive: Date;
    walletId?: string | null;
  }): Promise<number>;
  create(transaction: Transaction, tx?: ITransactionContext): Promise<Transaction>;
  update(transaction: Transaction, tx?: ITransactionContext): Promise<Transaction>;
  softDelete(id: string, tx?: ITransactionContext): Promise<void>;
  softDeleteByWalletId(walletId: string, tx?: ITransactionContext): Promise<void>;
}
