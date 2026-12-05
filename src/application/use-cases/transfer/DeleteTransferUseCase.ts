import { Wallet } from "../../../domain/entities/Wallet";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class DeleteTransferUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: { transferId: string; userId: string }): Promise<void> {
    await this.unitOfWork.execute(async (tx) => {
      const existing = await this.transactionRepository.findTransferPair(
        input.userId,
        input.transferId,
        tx
      );
      if (!existing) {
        throw new NotFoundError("Transfer not found.");
      }

      const sourceTx = existing.source.transaction;
      const destTx = existing.destination.transaction;

      const walletIds = Array.from(new Set([sourceTx.walletId, destTx.walletId])).sort();
      const lockedWallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        walletIds,
        tx
      );
      const walletMap = new Map<string, Wallet>(lockedWallets.map((w) => [w.id!, w]));

      const sourceWallet = walletMap.get(sourceTx.walletId);
      const destWallet = walletMap.get(destTx.walletId);
      if (!sourceWallet || !destWallet) {
        throw new NotFoundError("Wallet not found.");
      }

      await this.walletRepository.update(sourceWallet.credit(sourceTx.amount), tx);
      await this.walletRepository.update(destWallet.debit(sourceTx.amount), tx);

      await this.transactionRepository.softDelete(sourceTx.id!, tx);
      await this.transactionRepository.softDelete(destTx.id!, tx);
    });
  }
}
