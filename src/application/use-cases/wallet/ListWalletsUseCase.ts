import { toWalletOutputDTO, WalletOutputDTO } from "../../dtos/WalletDTO";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class ListWalletsUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  async execute(userId: string): Promise<WalletOutputDTO[]> {
    const results = await this.walletRepository.findAllByUserId(userId);
    return results.map((item) => toWalletOutputDTO(item.wallet, item.transactions));
  }
}
