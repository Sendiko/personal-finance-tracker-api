import { Op } from "sequelize";
import { IBudgetRepository } from "../../../application/interfaces/IBudgetRepository";
import { Budget } from "../../../domain/entities/Budget";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { BudgetModel } from "../models";
import { toBudgetEntity } from "./mappers";

export class SequelizeBudgetRepository implements IBudgetRepository {
  async findAllByUserId(userId: string): Promise<Budget[]> {
    const records = await BudgetModel.findAll({
      where: { userId },
      order: [["startDate", "DESC"]],
    });
    return records.map(toBudgetEntity);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Budget | null> {
    const record = await BudgetModel.findOne({ where: { id, userId } });
    return record ? toBudgetEntity(record) : null;
  }

  async findActiveForDate(userId: string, date: string): Promise<Budget | null> {
    const record = await BudgetModel.findOne({
      where: {
        userId,
        startDate: { [Op.lte]: date },
        endDate: { [Op.gte]: date },
      },
      order: [["startDate", "DESC"]],
    });
    return record ? toBudgetEntity(record) : null;
  }

  async create(budget: Budget): Promise<Budget> {
    const created = await BudgetModel.create({
      id: budget.id,
      amount: budget.amount,
      startDate: budget.startDate,
      endDate: budget.endDate,
      userId: budget.userId,
      walletId: budget.walletId,
    });
    return toBudgetEntity(created);
  }

  async update(budget: Budget): Promise<Budget> {
    const record = await BudgetModel.findOne({
      where: { id: budget.id, userId: budget.userId },
    });
    if (!record) {
      throw new NotFoundError("Budget not found.");
    }

    await record.update({
      amount: budget.amount,
      startDate: budget.startDate,
      endDate: budget.endDate,
      walletId: budget.walletId,
    });
    return toBudgetEntity(record);
  }

  async delete(id: string): Promise<void> {
    await BudgetModel.destroy({ where: { id } });
  }
}
