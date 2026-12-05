import {
  CategoryWithTransactions,
  ICategoryRepository,
} from "../../../application/interfaces/ICategoryRepository";
import { Category } from "../../../domain/entities/Category";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { CategoryModel, TransactionModel } from "../models";
import { toCategoryEntity, toTransactionEntity } from "./mappers";

interface CategoryModelWithTransactions extends CategoryModel {
  transactions?: TransactionModel[];
}

export class SequelizeCategoryRepository implements ICategoryRepository {
  async findAllByUserId(userId: string): Promise<CategoryWithTransactions[]> {
    const records = (await CategoryModel.findAll({
      where: { userId },
      include: [TransactionModel],
    })) as CategoryModelWithTransactions[];

    return records.map((record) => ({
      category: toCategoryEntity(record),
      transactions: (record.transactions ?? []).map(toTransactionEntity),
    }));
  }

  async findAllPlainByUserId(userId: string): Promise<Category[]> {
    const records = await CategoryModel.findAll({ where: { userId } });
    return records.map(toCategoryEntity);
  }

  async findById(id: string): Promise<Category | null> {
    const record = await CategoryModel.findByPk(id);
    return record ? toCategoryEntity(record) : null;
  }

  async findByIdWithTransactions(id: string): Promise<CategoryWithTransactions | null> {
    const record = (await CategoryModel.findOne({
      where: { id },
      include: [TransactionModel],
    })) as CategoryModelWithTransactions | null;

    if (!record) {
      return null;
    }

    return {
      category: toCategoryEntity(record),
      transactions: (record.transactions ?? []).map(toTransactionEntity),
    };
  }

  async create(category: Category): Promise<Category> {
    const created = await CategoryModel.create({
      id: category.id,
      name: category.name,
      description: category.description,
      userId: category.userId,
      budget: category.budget,
      color: category.color,
      icon: category.icon,
    });
    return toCategoryEntity(created);
  }

  async update(category: Category): Promise<Category> {
    const record = await CategoryModel.findByPk(category.id);
    if (!record) {
      throw new NotFoundError("Category not found.");
    }

    await record.update({
      name: category.name,
      description: category.description,
      budget: category.budget,
      color: category.color,
      icon: category.icon,
    });
    return toCategoryEntity(record);
  }

  async delete(id: string): Promise<void> {
    await CategoryModel.destroy({ where: { id } });
  }
}
