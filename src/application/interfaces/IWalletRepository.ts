import { Transaction } from "../../domain/entities/Transaction";
import { Wallet } from "../../domain/entities/Wallet";
import { ITransactionContext } from "./IUnitOfWork";

export interface WalletWithTransactions {
  wallet: Wallet;
  transactions: Transaction[];
}

export interface IWalletRepository {
  findAllByUserId(userId: string): Promise<WalletWithTransactions[]>;
  findById(id: string, tx?: ITransactionContext): Promise<Wallet | null>;
  findByIdWithTransactions(id: string): Promise<WalletWithTransactions | null>;
  findByIdsForUpdate(userId: string, ids: string[], tx: ITransactionContext): Promise<Wallet[]>;
  create(wallet: Wallet): Promise<Wallet>;
  update(wallet: Wallet, tx?: ITransactionContext): Promise<Wallet>;
  delete(id: string, tx?: ITransactionContext): Promise<void>;
}
