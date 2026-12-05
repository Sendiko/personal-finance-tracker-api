import {
  IUserRepository,
  UserWithRelations,
} from "../../../application/interfaces/IUserRepository";
import { User } from "../../../domain/entities/User";
import { ConflictError } from "../../../domain/errors/ConflictError";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { BudgetModel, CategoryModel, UserModel, WalletModel } from "../models";
import {
  toBudgetEntity,
  toCategoryEntity,
  toUserEntity,
  toWalletEntity,
} from "./mappers";

interface UserModelWithAssociations extends UserModel {
  wallets?: WalletModel[];
  categories?: CategoryModel[];
  budgets?: BudgetModel[];
}

export class SequelizeUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const record = await UserModel.findByPk(id);
    return record ? toUserEntity(record) : null;
  }

  async findByIdWithRelations(id: string): Promise<UserWithRelations | null> {
    const record = (await UserModel.findOne({
      where: { id },
      include: [WalletModel, CategoryModel, BudgetModel],
    })) as UserModelWithAssociations | null;

    if (!record) {
      return null;
    }

    return {
      user: toUserEntity(record),
      wallets: (record.wallets ?? []).map(toWalletEntity),
      categories: (record.categories ?? []).map(toCategoryEntity),
      budgets: (record.budgets ?? []).map(toBudgetEntity),
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await UserModel.findOne({ where: { email } });
    return record ? toUserEntity(record) : null;
  }

  async findByName(name: string): Promise<User | null> {
    const record = await UserModel.findOne({ where: { name } });
    return record ? toUserEntity(record) : null;
  }

  async findByToken(token: string): Promise<User | null> {
    const record = await UserModel.findOne({ where: { token } });
    return record ? toUserEntity(record) : null;
  }

  async create(user: User): Promise<User> {
    try {
      const created = await UserModel.create({
        id: user.id,
        name: user.name,
        email: user.email.toString(),
        password: user.passwordHash,
        token: user.token,
      });
      return toUserEntity(created);
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name: string }).name === "SequelizeUniqueConstraintError"
      ) {
        throw new ConflictError("Email is already registered.");
      }
      throw error;
    }
  }

  async update(user: User): Promise<User> {
    const record = await UserModel.findByPk(user.id);
    if (!record) {
      throw new NotFoundError("User not found.");
    }

    try {
      await record.update({
        name: user.name,
        email: user.email.toString(),
        password: user.passwordHash,
        token: user.token,
      });
      return toUserEntity(record);
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name: string }).name === "SequelizeUniqueConstraintError"
      ) {
        throw new ConflictError("Email is already registered.");
      }
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    await UserModel.destroy({ where: { id } });
  }
}
