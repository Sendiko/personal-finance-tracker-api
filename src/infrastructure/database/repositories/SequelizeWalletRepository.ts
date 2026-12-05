import { Op } from "sequelize";
import { ITransactionContext } from "../../../application/interfaces/IUnitOfWork";
import {
  IWalletRepository,
  WalletWithTransactions,
} from "../../../application/interfaces/IWalletRepository";
import { Wallet } from "../../../domain/entities/Wallet";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { extractSequelizeTransaction } from "../SequelizeUnitOfWork";
import { TransactionModel, WalletModel } from "../models";
import { toTransactionEntity, toWalletEntity } from "./mappers";

interface WalletModelWithTransactions extends WalletModel {
  transactions?: TransactionModel[];
}

export class SequelizeWalletRepository implements IWalletRepository {
  async findAllByUserId(userId: string): Promise<WalletWithTransactions[]> {
    const records = (await WalletModel.findAll({
      where: { userId },
      include: [TransactionModel],
    })) as WalletModelWithTransactions[];

    return records.map((record) => ({
      wallet: toWalletEntity(record),
      transactions: (record.transactions ?? []).map(toTransactionEntity),
    }));
  }

  async findById(id: string, tx?: ITransactionContext): Promise<Wallet | null> {
    const transaction = extractSequelizeTransaction(tx);
    const record = await WalletModel.findByPk(id, { transaction });
    return record ? toWalletEntity(record) : null;
  }

  async findByIdWithTransactions(id: string): Promise<WalletWithTransactions | null> {
    const record = (await WalletModel.findOne({
      where: { id },
      include: [TransactionModel],
    })) as WalletModelWithTransactions | null;

    if (!record) {
      return null;
    }

    return {
      wallet: toWalletEntity(record),
      transactions: (record.transactions ?? []).map(toTransactionEntity),
    };
  }

  async findByIdsForUpdate(
    userId: string,
    ids: string[],
    tx: ITransactionContext
  ): Promise<Wallet[]> {
    const transaction = extractSequelizeTransaction(tx);
    const records = await WalletModel.findAll({
      where: {
        userId,
        id: { [Op.in]: ids },
      },
      transaction,
      lock: transaction?.LOCK.UPDATE,
    });

    return records.map(toWalletEntity);
  }

  async create(wallet: Wallet): Promise<Wallet> {
    const created = await WalletModel.create({
      id: wallet.id,
      name: wallet.name,
      purpose: wallet.purpose,
      type: wallet.type,
      balance: wallet.balance,
      walletNumber: wallet.walletNumber,
      userId: wallet.userId,
    });
    return toWalletEntity(created);
  }

  async update(wallet: Wallet, tx?: ITransactionContext): Promise<Wallet> {
    const transaction = extractSequelizeTransaction(tx);
    const record = await WalletModel.findByPk(wallet.id, { transaction });
    if (!record) {
      throw new NotFoundError("Wallet not found.");
    }

    await record.update(
      {
        name: wallet.name,
        purpose: wallet.purpose,
        type: wallet.type,
        balance: wallet.balance,
        walletNumber: wallet.walletNumber,
      },
      { transaction }
    );
    return toWalletEntity(record);
  }

  async delete(id: string, tx?: ITransactionContext): Promise<void> {
    const transaction = extractSequelizeTransaction(tx);
    await WalletModel.destroy({ where: { id }, transaction });
  }
}
