import { Category } from "../../domain/entities/Category";
import { Transaction } from "../../domain/entities/Transaction";

export interface CategoryWithTransactions {
  category: Category;
  transactions: Transaction[];
}

export interface ICategoryRepository {
  findAllByUserId(userId: string): Promise<CategoryWithTransactions[]>;
  findAllPlainByUserId(userId: string): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findByIdWithTransactions(id: string): Promise<CategoryWithTransactions | null>;
  create(category: Category): Promise<Category>;
  update(category: Category): Promise<Category>;
  delete(id: string): Promise<void>;
}
