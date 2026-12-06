import { Transfer } from "../../../domain/entities/Transfer";
import { Wallet } from "../../../domain/entities/Wallet";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { parseOptionalDate } from "../../../domain/value-objects/DateRange";
import {
  toTransferOutputDTO,
  TransferOutputDTO,
  UpdateTransferInputDTO,
} from "../../dtos/TransferDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class UpdateTransferUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: UpdateTransferInputDTO): Promise<TransferOutputDTO> {
    const parsedDate = parseOptionalDate(input.date);

    return this.unitOfWork.execute(async (tx) => {
      const existing = await this.transactionRepository.findTransferPair(
        input.userId,
        input.transferId,
        tx
      );
      if (!existing) {
        throw new NotFoundError("Transfer not found.");
      }

      const oldSource = existing.source.transaction;
      const oldDest = existing.destination.transaction;

      const nextName = input.name !== undefined ? input.name : oldSource.merchant;
      const nextAmount = input.amount !== undefined ? Number(input.amount) : oldSource.amount;
      const nextSourceWalletId = input.sourceWalletId ?? oldSource.walletId;
      const nextDestinationWalletId = input.destinationWalletId ?? oldDest.walletId;
      const nextCategoryId = input.categoryId ?? oldSource.categoryId;
      const nextDate = parsedDate ?? oldSource.createdAt;

      // Validate updated transfer invariants using the Transfer domain entity
      Transfer.createPair({
        transferId: input.transferId,
        userId: input.userId,
        name: nextName,
        amount: nextAmount,
        sourceWalletId: nextSourceWalletId,
        destinationWalletId: nextDestinationWalletId,
        categoryId: nextCategoryId,
        date: nextDate,
      });

      const allWalletIds = Array.from(
        new Set([
          oldSource.walletId,
          oldDest.walletId,
          nextSourceWalletId,
          nextDestinationWalletId,
        ])
      ).sort();

      const lockedWallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        allWalletIds,
        tx
      );
      const walletMap = new Map<string, Wallet>(lockedWallets.map((w) => [w.id!, w]));

      const prevSourceWallet = walletMap.get(oldSource.walletId);
      const prevDestWallet = walletMap.get(oldDest.walletId);
      if (!prevSourceWallet || !prevDestWallet) {
        throw new NotFoundError("Wallet not found.");
      }

      walletMap.set(oldSource.walletId, prevSourceWallet.credit(oldSource.amount));
      walletMap.set(
        oldDest.walletId,
        walletMap.get(oldDest.walletId)!.debit(oldSource.amount)
      );

      const newSourceWallet = walletMap.get(nextSourceWalletId);
      const newDestWallet = walletMap.get(nextDestinationWalletId);
      if (!newSourceWallet || !newDestWallet) {
        throw new NotFoundError("Wallet not found.");
      }

      walletMap.set(nextSourceWalletId, newSourceWallet.debit(nextAmount));
      walletMap.set(
        nextDestinationWalletId,
        walletMap.get(nextDestinationWalletId)!.credit(nextAmount)
      );

      for (const [id, wallet] of walletMap.entries()) {
        walletMap.set(id, await this.walletRepository.update(wallet, tx));
      }

      const transferDisplayName =
        nextName && nextName.trim().length > 0 ? nextName.trim() : "Wallet transfer";

      const updatedSourceTx = await this.transactionRepository.update(
        oldSource.withUpdates({
          merchant: transferDisplayName,
          amount: nextAmount,
          type: "expense",
          categoryId: nextCategoryId,
          walletId: nextSourceWalletId,
          createdAt: nextDate,
        }),
        tx
      );

      const updatedDestTx = await this.transactionRepository.update(
        oldDest.withUpdates({
          merchant: transferDisplayName,
          amount: nextAmount,
          type: "income",
          categoryId: nextCategoryId,
          walletId: nextDestinationWalletId,
          createdAt: nextDate,
        }),
        tx
      );

      return toTransferOutputDTO({
        source: {
          transaction: updatedSourceTx,
          wallet: walletMap.get(nextSourceWalletId)!,
          category: null,
        },
        destination: {
          transaction: updatedDestTx,
          wallet: walletMap.get(nextDestinationWalletId)!,
          category: null,
        },
      });
    });
  }
}
