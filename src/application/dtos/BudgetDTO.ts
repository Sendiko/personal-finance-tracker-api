import { Budget, BudgetSummary } from "../../domain/entities/Budget";

export interface CreateBudgetInputDTO {
  userId: string;
  amount: number;
  startDate: string;
  endDate: string;
  walletId?: string | null;
}

export interface UpdateBudgetInputDTO {
  id: string;
  userId: string;
  amount?: number;
  startDate?: string;
  endDate?: string;
  walletId?: string | null;
}

export interface BudgetOutputDTO {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  userId: string;
  walletId: string | null;
  createdAt: Date;
  updatedAt: Date;
  summary: BudgetSummary;
}

export function toBudgetOutputDTO(budget: Budget, summary: BudgetSummary): BudgetOutputDTO {
  return {
    id: budget.id!,
    amount: budget.amount,
    startDate: budget.startDate,
    endDate: budget.endDate,
    userId: budget.userId,
    walletId: budget.walletId,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
    summary,
  };
}
