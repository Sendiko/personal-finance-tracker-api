import { NotFoundError } from "../../../domain/errors/NotFoundError";
import {
  toUserStatisticsOutputDTO,
  UserStatisticsOutputDTO,
} from "../../dtos/UserDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUserRepository } from "../../interfaces/IUserRepository";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class GetUserStatisticsUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(userId: string): Promise<UserStatisticsOutputDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const [walletsWithTx, transactions] = await Promise.all([
      this.walletRepository.findAllByUserId(userId),
      this.transactionRepository.findNonTransferByUserId(userId),
    ]);

    return toUserStatisticsOutputDTO({
      wallets: walletsWithTx.map((item) => item.wallet),
      count: transactions.count,
      rows: transactions.rows,
    });
  }
}
