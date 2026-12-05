import { NotFoundError } from "../../../domain/errors/NotFoundError";
import {
  toWalletOutputDTO,
  UpdateWalletInputDTO,
  WalletOutputDTO,
} from "../../dtos/WalletDTO";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class UpdateWalletUseCase {
  constructor(private readonly walletRepository: IWalletRepository) {}

  async execute(input: UpdateWalletInputDTO): Promise<WalletOutputDTO> {
    const existing = await this.walletRepository.findById(input.id);
    if (!existing || existing.userId !== input.userId) {
      throw new NotFoundError("Wallet not found.");
    }

    const updated = existing.withUpdates({
      name: input.name,
      purpose: input.purpose,
      type: input.type,
      balance: input.balance !== undefined ? Number(input.balance) : undefined,
      walletNumber: input.walletNumber,
    });

    const saved = await this.walletRepository.update(updated);
    return toWalletOutputDTO(saved);
  }
}
