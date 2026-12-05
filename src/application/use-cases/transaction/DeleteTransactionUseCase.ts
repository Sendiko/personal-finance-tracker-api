import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class DeleteTransactionUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: { id: string; userId: string }): Promise<void> {
    await this.unitOfWork.execute(async (tx) => {
      const existing = await this.transactionRepository.findById(input.id, tx);
      if (!existing || existing.userId !== input.userId) {
        throw new NotFoundError("Transaction not found.");
      }

      const wallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        [existing.walletId],
        tx
      );
      const wallet = wallets[0];
      if (!wallet) {
        throw new NotFoundError("Wallet not found.");
      }

      const reversedWallet = wallet.revertTransaction(existing.type, existing.amount);
      await this.walletRepository.update(reversedWallet, tx);
      await this.transactionRepository.softDelete(existing.id!, tx);
    });
  }
}
