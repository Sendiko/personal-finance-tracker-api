import { Wallet } from "../../../domain/entities/Wallet";
import {
  CreateWalletInputDTO,
  toWalletOutputDTO,
  WalletOutputDTO,
} from "../../dtos/WalletDTO";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class CreateWalletUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  async execute(input: CreateWalletInputDTO): Promise<WalletOutputDTO> {
    const wallet = Wallet.create({
      name: input.name,
      purpose: input.purpose,
      type: input.type,
      balance: Number(input.balance),
      walletNumber: input.walletNumber ?? null,
      userId: input.userId,
    });

    const saved = await this.walletRepository.create(wallet);
    return toWalletOutputDTO(saved);
  }
}
