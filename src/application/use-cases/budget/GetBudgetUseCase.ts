import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { BudgetOutputDTO, toBudgetOutputDTO } from "../../dtos/BudgetDTO";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { computeBudgetSummary } from "./computeBudgetSummary";

export class GetBudgetUseCase {
  constructor(
    private readonly budgetRepository: IBudgetRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(input: { id: string; userId: string }): Promise<BudgetOutputDTO> {
    const budget = await this.budgetRepository.findByIdAndUserId(input.id, input.userId);
    if (!budget) {
      throw new NotFoundError("Budget not found.");
    }

    const summary = await computeBudgetSummary(budget, this.transactionRepository);
    return toBudgetOutputDTO(budget, summary);
  }
}
