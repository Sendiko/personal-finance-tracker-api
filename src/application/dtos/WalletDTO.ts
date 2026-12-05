import { Transaction } from "../../domain/entities/Transaction";
import { Wallet } from "../../domain/entities/Wallet";
import { WalletType } from "../../domain/value-objects/WalletType";
import { toTransactionOutputDTO, TransactionOutputDTO } from "./TransactionDTO";

export interface CreateWalletInputDTO {
  userId: string;
  name: string;
  purpose: string;
  type: unknown;
  balance: number;
  walletNumber?: string | null;
}

export interface UpdateWalletInputDTO {
  id: string;
  userId: string;
  name?: string;
  purpose?: string;
  type?: unknown;
  balance?: number;
  walletNumber?: string | null;
}

export interface WalletOutputDTO {
  id: string;
  name: string;
  purpose: string;
  type: WalletType;
  balance: number;
  walletNumber: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  transactions?: TransactionOutputDTO[];
}

export function toWalletOutputDTO(
  wallet: Wallet,
  transactions?: Transaction[]
): WalletOutputDTO {
  const dto: WalletOutputDTO = {
    id: wallet.id!,
    name: wallet.name,
    purpose: wallet.purpose,
    type: wallet.type,
    balance: wallet.balance,
    walletNumber: wallet.walletNumber,
    userId: wallet.userId,
    createdAt: wallet.createdAt,
    updatedAt: wallet.updatedAt,
  };

  if (transactions !== undefined) {
    dto.transactions = transactions.map((tx) => toTransactionOutputDTO(tx));
  }

  return dto;
}
