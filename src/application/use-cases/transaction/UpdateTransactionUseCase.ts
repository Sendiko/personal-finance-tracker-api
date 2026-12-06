import { Wallet } from "../../../domain/entities/Wallet";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { parseOptionalDate } from "../../../domain/value-objects/DateRange";
import {
  toTransactionOutputDTO,
  TransactionOutputDTO,
  UpdateTransactionInputDTO,
} from "../../dtos/TransactionDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class UpdateTransactionUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: UpdateTransactionInputDTO): Promise<TransactionOutputDTO> {
    const parsedDate = parseOptionalDate(input.date);

    const savedTx = await this.unitOfWork.execute(async (tx) => {
      const existing = await this.transactionRepository.findById(input.id, tx);
      if (!existing || existing.userId !== input.userId) {
        throw new NotFoundError("Transaction not found.");
      }

      const updatedTx = existing.withUpdates({
        merchant: input.merchant,
        description: input.description,
        amount: input.amount !== undefined ? Number(input.amount) : undefined,
        type: input.type,
        categoryId: input.categoryId,
        walletId: input.walletId,
        createdAt: parsedDate,
      });

      const walletIds = Array.from(new Set([existing.walletId, updatedTx.walletId])).sort();
      const lockedWallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        walletIds,
        tx
      );
      const walletMap = new Map<string, Wallet>(
        lockedWallets.map((wallet) => [wallet.id!, wallet])
      );

      const oldWallet = walletMap.get(existing.walletId);
      if (!oldWallet) {
        throw new NotFoundError("Wallet not found.");
      }
      walletMap.set(
        existing.walletId,
        oldWallet.revertTransaction(existing.type, existing.amount)
      );

      const newWallet = walletMap.get(updatedTx.walletId);
      if (!newWallet) {
        throw new NotFoundError("Wallet not found.");
      }
      walletMap.set(
        updatedTx.walletId,
        newWallet.applyTransaction(updatedTx.type, updatedTx.amount)
      );

      for (const wallet of walletMap.values()) {
        await this.walletRepository.update(wallet, tx);
      }

      return this.transactionRepository.update(updatedTx, tx);
    });

    return toTransactionOutputDTO(savedTx);
  }
}
