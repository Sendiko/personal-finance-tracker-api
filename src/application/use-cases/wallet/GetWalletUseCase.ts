import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { toWalletOutputDTO, WalletOutputDTO } from "../../dtos/WalletDTO";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class GetWalletUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  async execute(input: { id: string; userId: string }): Promise<WalletOutputDTO> {
    const result = await this.walletRepository.findByIdWithTransactions(input.id);
    if (!result || result.wallet.userId !== input.userId) {
      throw new NotFoundError("Wallet not found.");
    }

    return toWalletOutputDTO(result.wallet, result.transactions);
  }
}
