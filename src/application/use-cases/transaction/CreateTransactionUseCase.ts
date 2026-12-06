import { Transaction } from "../../../domain/entities/Transaction";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { parseOptionalDate } from "../../../domain/value-objects/DateRange";
import {
  CreateTransactionInputDTO,
  toTransactionOutputDTO,
  TransactionOutputDTO,
} from "../../dtos/TransactionDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class CreateTransactionUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: CreateTransactionInputDTO): Promise<TransactionOutputDTO> {
    const parsedDate = parseOptionalDate(input.date);

    const savedTx = await this.unitOfWork.execute(async (tx) => {
      const wallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        [input.walletId],
        tx
      );
      const wallet = wallets[0];
      if (!wallet) {
        throw new NotFoundError("Wallet not found.");
      }

      const transaction = Transaction.create({
        merchant: input.merchant,
        description: input.description,
        amount: Number(input.amount),
        type: input.type,
        isTransfer: input.isTransfer ?? false,
        transferId: input.transferId ?? null,
        categoryId: input.categoryId,
        userId: input.userId,
        walletId: input.walletId,
        createdAt: parsedDate,
      });

      const updatedWallet = wallet.applyTransaction(transaction.type, transaction.amount);
      await this.walletRepository.update(updatedWallet, tx);
      return this.transactionRepository.create(transaction, tx);
    });

    return toTransactionOutputDTO(savedTx);
  }
}
