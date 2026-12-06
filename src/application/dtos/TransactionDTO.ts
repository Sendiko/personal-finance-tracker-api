import { Category } from "../../domain/entities/Category";
import { Transaction } from "../../domain/entities/Transaction";
import { Wallet } from "../../domain/entities/Wallet";
import { TransactionType } from "../../domain/value-objects/TransactionType";
import { CategoryOutputDTO, toCategoryOutputDTO } from "./CategoryDTO";
import { toWalletOutputDTO, WalletOutputDTO } from "./WalletDTO";

export interface ListTransactionsInputDTO {
  userId: string;
  startDate?: string;
  endDate?: string;
  type?: string | string[];
}

export interface CreateTransactionInputDTO {
  userId: string;
  merchant: string;
  description?: string | null;
  amount: number;
  type: unknown;
  isTransfer?: boolean;
  transferId?: string | null;
  categoryId: string;
  walletId: string;
  date?: unknown;
}

export interface UpdateTransactionInputDTO {
  id: string;
  userId: string;
  merchant?: string;
  description?: string | null;
  amount?: number;
  type?: unknown;
  categoryId?: string;
  walletId?: string;
  date?: unknown;
}

export interface TransactionOutputDTO {
  id: string;
  merchant: string;
  description: string | null;
  amount: number;
  type: TransactionType;
  isTransfer: boolean;
  transferId: string | null;
  categoryId: string;
  walletId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  wallet?: WalletOutputDTO | null;
  category?: CategoryOutputDTO | null;
}

export function toTransactionOutputDTO(
  transaction: Transaction,
  relations?: { wallet?: Wallet | null; category?: Category | null }
): TransactionOutputDTO {
  const dto: TransactionOutputDTO = {
    id: transaction.id!,
    merchant: transaction.merchant,
    description: transaction.description,
    amount: transaction.amount,
    type: transaction.type,
    isTransfer: transaction.isTransfer,
    transferId: transaction.transferId,
    categoryId: transaction.categoryId,
    walletId: transaction.walletId,
    userId: transaction.userId,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
    deletedAt: transaction.deletedAt,
  };

  if (relations?.wallet !== undefined) {
    dto.wallet = relations.wallet ? toWalletOutputDTO(relations.wallet) : null;
  }
  if (relations?.category !== undefined) {
    dto.category = relations.category ? toCategoryOutputDTO(relations.category) : null;
  }

  return dto;
}
