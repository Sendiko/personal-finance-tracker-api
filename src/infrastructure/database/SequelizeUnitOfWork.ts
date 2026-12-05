import { Transaction as SequelizeTransaction } from "sequelize";
import { ITransactionContext, IUnitOfWork } from "../../application/interfaces/IUnitOfWork";
import { sequelize } from "./sequelize";

export class SequelizeTransactionContext implements ITransactionContext {
  constructor(public readonly transaction: SequelizeTransaction) {}
}

export function extractSequelizeTransaction(
  tx?: ITransactionContext
): SequelizeTransaction | undefined {
  if (tx instanceof SequelizeTransactionContext) {
    return tx.transaction;
  }
  return undefined;
}

export class SequelizeUnitOfWork implements IUnitOfWork {
  async execute<T>(work: (tx: ITransactionContext) => Promise<T>): Promise<T> {
    return sequelize.transaction(async (sequelizeTx) => {
      return work(new SequelizeTransactionContext(sequelizeTx));
    });
  }
}
