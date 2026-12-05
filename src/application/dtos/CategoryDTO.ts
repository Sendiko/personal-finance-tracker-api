import { Category } from "../../domain/entities/Category";
import { Transaction } from "../../domain/entities/Transaction";
import { CategoryIcon } from "../../domain/value-objects/CategoryIcon";
import { toTransactionOutputDTO, TransactionOutputDTO } from "./TransactionDTO";

export interface CreateCategoryInputDTO {
  userId: string;
  name: string;
  description?: string | null;
  budget?: number | null;
  color?: string | null;
  icon?: unknown;
}

export interface UpdateCategoryInputDTO {
  id: string;
  userId: string;
  name?: string;
  description?: string | null;
  budget?: number | null;
  color?: string | null;
  icon?: unknown;
}

export interface CategoryOutputDTO {
  id: string;
  name: string;
  description: string | null;
  budget: number;
  color: string;
  icon: CategoryIcon;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  transactions?: TransactionOutputDTO[];
}

export function toCategoryOutputDTO(
  category: Category,
  transactions?: Transaction[]
): CategoryOutputDTO {
  const dto: CategoryOutputDTO = {
    id: category.id!,
    name: category.name,
    description: category.description,
    budget: category.budget,
    color: category.color,
    icon: category.icon,
    userId: category.userId,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };

  if (transactions !== undefined) {
    dto.transactions = transactions.map((tx) => toTransactionOutputDTO(tx));
  }

  return dto;
}
