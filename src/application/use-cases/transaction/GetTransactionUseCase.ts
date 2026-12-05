import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { toTransactionOutputDTO, TransactionOutputDTO } from "../../dtos/TransactionDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";

export class GetTransactionUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(input: { id: string; userId: string }): Promise<TransactionOutputDTO> {
    const result = await this.transactionRepository.findByIdWithRelations(input.id);
    if (!result || result.transaction.userId !== input.userId) {
      throw new NotFoundError("Transaction not found.");
    }

    return toTransactionOutputDTO(result.transaction, {
      wallet: result.wallet,
      category: result.category,
    });
  }
}
