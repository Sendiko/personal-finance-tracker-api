import { ITransactionContext, IUnitOfWork } from "../../src/application/interfaces/IUnitOfWork";

export class InMemoryUnitOfWork implements IUnitOfWork {
  async execute<T>(work: (tx: ITransactionContext) => Promise<T>): Promise<T> {
    return work({});
  }
}
