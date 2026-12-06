import { TransactionWithRelations } from "../interfaces/ITransactionRepository";
import { toTransactionOutputDTO, TransactionOutputDTO } from "./TransactionDTO";

export interface CreateTransferInputDTO {
  userId: string;
  name?: string;
  amount: number;
  sourceWalletId: string;
  destinationWalletId: string;
  categoryId: string;
  date?: unknown;
}

export interface UpdateTransferInputDTO {
  transferId: string;
  userId: string;
  name?: string;
  amount?: number;
  sourceWalletId?: string;
  destinationWalletId?: string;
  categoryId?: string;
  date?: unknown;
}

export interface TransferOutputDTO {
  transferId: string;
  name: string;
  amount: number;
  categoryId: string;
  sourceWalletId: string;
  destinationWalletId: string;
  date: Date;
  sourceTransaction: TransactionOutputDTO;
  destinationTransaction: TransactionOutputDTO;
}

export function toTransferOutputDTO(pair: {
  source: TransactionWithRelations;
  destination: TransactionWithRelations;
}): TransferOutputDTO {
  return {
    transferId: pair.source.transaction.transferId!,
    name: pair.source.transaction.merchant,
    amount: pair.source.transaction.amount,
    categoryId: pair.source.transaction.categoryId,
    sourceWalletId: pair.source.transaction.walletId,
    destinationWalletId: pair.destination.transaction.walletId,
    date: pair.source.transaction.createdAt,
    sourceTransaction: toTransactionOutputDTO(pair.source.transaction, {
      wallet: pair.source.wallet,
    }),
    destinationTransaction: toTransactionOutputDTO(pair.destination.transaction, {
      wallet: pair.destination.wallet,
    }),
  };
}
