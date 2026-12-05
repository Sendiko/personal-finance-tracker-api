import { toTransferOutputDTO, TransferOutputDTO } from "../../dtos/TransferDTO";
import {
  ITransactionRepository,
  TransactionWithRelations,
} from "../../interfaces/ITransactionRepository";

export class ListTransfersUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(userId: string): Promise<TransferOutputDTO[]> {
    const transactions = await this.transactionRepository.findTransferTransactionsByUserId(userId);
    const groups = new Map<string, TransactionWithRelations[]>();

    for (const item of transactions) {
      const transferId = item.transaction.transferId;
      if (!transferId) continue;
      const group = groups.get(transferId) ?? [];
      group.push(item);
      groups.set(transferId, group);
    }

    const transfers: TransferOutputDTO[] = [];
    for (const pair of groups.values()) {
      const source = pair.find((item) => item.transaction.type === "expense");
      const destination = pair.find((item) => item.transaction.type === "income");
      if (source && destination) {
        transfers.push(toTransferOutputDTO({ source, destination }));
      }
    }

    return transfers;
  }
}
