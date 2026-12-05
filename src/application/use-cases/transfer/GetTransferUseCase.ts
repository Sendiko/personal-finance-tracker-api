import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { toTransferOutputDTO, TransferOutputDTO } from "../../dtos/TransferDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";

export class GetTransferUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(input: { transferId: string; userId: string }): Promise<TransferOutputDTO> {
    const pair = await this.transactionRepository.findTransferPair(input.userId, input.transferId);
    if (!pair) {
      throw new NotFoundError("Transfer not found.");
    }

    return toTransferOutputDTO(pair);
  }
}
