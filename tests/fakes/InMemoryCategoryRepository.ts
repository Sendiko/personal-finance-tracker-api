import {
  CategoryWithTransactions,
  ICategoryRepository,
} from "../../src/application/interfaces/ICategoryRepository";
import { Category } from "../../src/domain/entities/Category";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryCategoryRepository implements ICategoryRepository {
  constructor(private readonly store: InMemoryStore) {}

  async findAllByUserId(userId: string): Promise<CategoryWithTransactions[]> {
    return Array.from(this.store.categories.values())
      .filter((c) => c.userId === userId)
      .map((category) => ({
        category,
        transactions: Array.from(this.store.transactions.values()).filter(
          (tx) => tx.categoryId === category.id && tx.deletedAt === null
        ),
      }));
  }

  async findAllPlainByUserId(userId: string): Promise<Category[]> {
    return Array.from(this.store.categories.values()).filter((c) => c.userId === userId);
  }

  async findById(id: string): Promise<Category | null> {
    return this.store.categories.get(id) ?? null;
  }

  async findByIdWithTransactions(id: string): Promise<CategoryWithTransactions | null> {
    const category = this.store.categories.get(id);
    if (!category) return null;

    return {
      category,
      transactions: Array.from(this.store.transactions.values()).filter(
        (tx) => tx.categoryId === id && tx.deletedAt === null
      ),
    };
  }

  async create(category: Category): Promise<Category> {
    const id = category.id ?? this.store.nextId("cat");
    const persisted = Category.reconstitute({
      id,
      name: category.name,
      description: category.description,
      userId: category.userId,
      budget: category.budget,
      color: category.color,
      icon: category.icon,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });
    this.store.categories.set(id, persisted);
    return persisted;
  }

  async update(category: Category): Promise<Category> {
    if (!category.id || !this.store.categories.has(category.id)) {
      throw new NotFoundError("Category not found.");
    }
    this.store.categories.set(category.id, category);
    return category;
  }

  async delete(id: string): Promise<void> {
    this.store.categories.delete(id);
  }
}
