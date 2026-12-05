import { Budget } from "../../domain/entities/Budget";
import { Category } from "../../domain/entities/Category";
import { Transaction } from "../../domain/entities/Transaction";
import { User } from "../../domain/entities/User";
import { Wallet } from "../../domain/entities/Wallet";
import { CategoryOutputDTO, toCategoryOutputDTO } from "./CategoryDTO";
import { toTransactionOutputDTO, TransactionOutputDTO } from "./TransactionDTO";
import { toWalletOutputDTO, WalletOutputDTO } from "./WalletDTO";

export interface RegisterUserInputDTO {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserInputDTO {
  name?: string;
  email?: string;
  password: string;
}

export interface UpdateUserInputDTO {
  userId: string;
  name?: string;
  email?: string;
  password?: string;
}

export interface ChangePasswordInputDTO {
  userId: string;
  password: string;
}

export interface UserSummaryDTO {
  id: string;
  name: string;
  email: string;
}

export interface UserOutputDTO {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginOutputDTO extends UserOutputDTO {
  token: string;
}

export interface UserBudgetRelationDTO {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  userId: string;
  walletId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithRelationsDTO extends UserOutputDTO {
  wallets: WalletOutputDTO[];
  categories: CategoryOutputDTO[];
  budgets: UserBudgetRelationDTO[];
}

export interface UserStatisticsOutputDTO {
  wallets: WalletOutputDTO[];
  transactions: {
    count: number;
    rows: TransactionOutputDTO[];
  };
}

export function toUserOutputDTO(user: User): UserOutputDTO {
  return {
    id: user.id!,
    name: user.name,
    email: user.email.toString(),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function toUserWithRelationsDTO(params: {
  user: User;
  wallets: Wallet[];
  categories: Category[];
  budgets: Budget[];
}): UserWithRelationsDTO {
  return {
    ...toUserOutputDTO(params.user),
    wallets: params.wallets.map((wallet) => toWalletOutputDTO(wallet)),
    categories: params.categories.map((category) => toCategoryOutputDTO(category)),
    budgets: params.budgets.map((budget) => ({
      id: budget.id!,
      amount: budget.amount,
      startDate: budget.startDate,
      endDate: budget.endDate,
      userId: budget.userId,
      walletId: budget.walletId,
      createdAt: budget.createdAt,
      updatedAt: budget.updatedAt,
    })),
  };
}

export function toUserStatisticsOutputDTO(params: {
  wallets: Wallet[];
  count: number;
  rows: Transaction[];
}): UserStatisticsOutputDTO {
  return {
    wallets: params.wallets.map((wallet) => toWalletOutputDTO(wallet)),
    transactions: {
      count: params.count,
      rows: params.rows.map((tx) => toTransactionOutputDTO(tx)),
    },
  };
}
