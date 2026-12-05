import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class DeleteWalletUseCase {
  constructor(
    private readonly walletRepository: IWalletRepository,
    private readonly transactionRepository: ITransactionRepository,
    private readonly unitOfWork: IUnitOfWork
  ) {}

  async execute(input: { id: string; userId: string }): Promise<void> {
    await this.unitOfWork.execute(async (tx) => {
      const existing = await this.walletRepository.findById(input.id, tx);
      if (!existing || existing.userId !== input.userId) {
        throw new NotFoundError("Wallet not found.");
      }

      await this.transactionRepository.softDeleteByWalletId(input.id, tx);
      await this.walletRepository.delete(input.id, tx);
    });
  }
}
