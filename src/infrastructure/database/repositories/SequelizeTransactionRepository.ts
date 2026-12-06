import { Op } from "sequelize";
import {
  ITransactionRepository,
  NonTransferTransactionsResult,
  TransactionListFilter,
  TransactionWithRelations,
} from "../../../application/interfaces/ITransactionRepository";
import { ITransactionContext } from "../../../application/interfaces/IUnitOfWork";
import { Transaction } from "../../../domain/entities/Transaction";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { extractSequelizeTransaction } from "../SequelizeUnitOfWork";
import { CategoryModel, TransactionModel, WalletModel } from "../models";
import {
  toCategoryEntity,
  toTransactionEntity,
  toWalletEntity,
} from "./mappers";

interface TransactionModelWithRelations extends TransactionModel {
  wallet?: WalletModel | null;
  category?: CategoryModel | null;
}

function mapTransactionWithRelations(
  record: TransactionModelWithRelations
): TransactionWithRelations {
  return {
    transaction: toTransactionEntity(record),
    wallet: record.wallet ? toWalletEntity(record.wallet) : null,
    category: record.category ? toCategoryEntity(record.category) : null,
  };
}

export class SequelizeTransactionRepository implements ITransactionRepository {
  async findAllByFilter(
    filter: TransactionListFilter
  ): Promise<TransactionWithRelations[]> {
    const where: Record<string, unknown> = {
      userId: filter.userId,
    };

    if (filter.startDate || filter.endDate) {
      const dateFilter: Record<symbol, Date> = {};
      if (filter.startDate) {
        dateFilter[Op.gte] = filter.startDate;
      }
      if (filter.endDate) {
        dateFilter[Op.lte] = filter.endDate;
      }
      where.createdAt = dateFilter;
    }

    if (filter.types && filter.types.length > 0) {
      where.type =
        filter.types.length === 1 ? filter.types[0] : { [Op.in]: filter.types };
    }

    if (filter.isTransfer !== undefined) {
      where.isTransfer = filter.isTransfer;
    }

    if (filter.walletId !== undefined) {
      where.walletId = filter.walletId;
    }

    const records = (await TransactionModel.findAll({
      where,
      include: [WalletModel, CategoryModel],
      order: [["createdAt", "DESC"]],
    })) as TransactionModelWithRelations[];

    return records.map(mapTransactionWithRelations);
  }

  async findById(id: string, tx?: ITransactionContext): Promise<Transaction | null> {
    const transaction = extractSequelizeTransaction(tx);
    const record = await TransactionModel.findByPk(id, { transaction });
    return record ? toTransactionEntity(record) : null;
  }

  async findByIdWithRelations(id: string): Promise<TransactionWithRelations | null> {
    const record = (await TransactionModel.findByPk(id, {
      include: [WalletModel, CategoryModel],
    })) as TransactionModelWithRelations | null;

    return record ? mapTransactionWithRelations(record) : null;
  }

  async findTransferTransactionsByUserId(
    userId: string
  ): Promise<TransactionWithRelations[]> {
    const records = (await TransactionModel.findAll({
      where: { userId, isTransfer: true },
      include: [WalletModel],
      order: [["createdAt", "DESC"]],
    })) as TransactionModelWithRelations[];

    return records.map(mapTransactionWithRelations);
  }

  async findTransferPair(
    userId: string,
    transferId: string,
    tx?: ITransactionContext
  ): Promise<{
    source: TransactionWithRelations;
    destination: TransactionWithRelations;
  } | null> {
    const transaction = extractSequelizeTransaction(tx);
    const records = (await TransactionModel.findAll({
      where: { userId, transferId, isTransfer: true },
      include: [WalletModel],
      transaction,
      ...(transaction ? { lock: transaction.LOCK.UPDATE } : {}),
    })) as TransactionModelWithRelations[];

    const mapped = records.map(mapTransactionWithRelations);
    const source = mapped.find((item) => item.transaction.type === "expense");
    const destination = mapped.find((item) => item.transaction.type === "income");

    return source && destination ? { source, destination } : null;
  }

  async findNonTransferByUserId(
    userId: string
  ): Promise<NonTransferTransactionsResult> {
    const result = await TransactionModel.findAndCountAll({
      where: {
        userId,
        isTransfer: {
          [Op.not]: true,
        },
      },
    });

    return {
      count: result.count,
      rows: result.rows.map(toTransactionEntity),
    };
  }

  async sumExpensesInPeriod(params: {
    userId: string;
    start: Date;
    endExclusive: Date;
    walletId?: string | null;
  }): Promise<number> {
    const where: Record<string, unknown> = {
      userId: params.userId,
      type: "expense",
      isTransfer: false,
      createdAt: {
        [Op.gte]: params.start,
        [Op.lt]: params.endExclusive,
      },
    };

    if (params.walletId) {
      where.walletId = params.walletId;
    }

    const total = await TransactionModel.sum("amount", { where });
    return Number(total ?? 0);
  }

  async create(
    txEntity: Transaction,
    tx?: ITransactionContext
  ): Promise<Transaction> {
    const transaction = extractSequelizeTransaction(tx);
    const created = await TransactionModel.create(
      {
        id: txEntity.id,
        merchant: txEntity.merchant,
        description: txEntity.description,
        amount: txEntity.amount,
        type: txEntity.type,
        isTransfer: txEntity.isTransfer,
        transferId: txEntity.transferId,
        categoryId: txEntity.categoryId,
        userId: txEntity.userId,
        walletId: txEntity.walletId,
        createdAt: txEntity.createdAt,
      },
      { transaction }
    );
    return toTransactionEntity(created);
  }

  async update(
    txEntity: Transaction,
    tx?: ITransactionContext
  ): Promise<Transaction> {
    const transaction = extractSequelizeTransaction(tx);
    const record = await TransactionModel.findByPk(txEntity.id, { transaction });
    if (!record) {
      throw new NotFoundError("Transaction not found.");
    }

    record.set({
      merchant: txEntity.merchant,
      description: txEntity.description,
      amount: txEntity.amount,
      type: txEntity.type,
      categoryId: txEntity.categoryId,
      walletId: txEntity.walletId,
    });

    if (record.createdAt?.getTime() !== txEntity.createdAt.getTime()) {
      record.setDataValue("createdAt", txEntity.createdAt);
      record.changed("createdAt", true);
    }

    await record.save({ transaction });
    return toTransactionEntity(record);
  }

  async softDelete(id: string, tx?: ITransactionContext): Promise<void> {
    const transaction = extractSequelizeTransaction(tx);
    await TransactionModel.destroy({ where: { id }, transaction });
  }

  async softDeleteByWalletId(
    walletId: string,
    tx?: ITransactionContext
  ): Promise<void> {
    const transaction = extractSequelizeTransaction(tx);
    await TransactionModel.destroy({ where: { walletId }, transaction });
  }
}
