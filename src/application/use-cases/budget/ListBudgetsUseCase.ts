import { BudgetOutputDTO, toBudgetOutputDTO } from "../../dtos/BudgetDTO";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { computeBudgetSummary } from "./computeBudgetSummary";

export class ListBudgetsUseCase {
  constructor(
    private readonly budgetRepository: IBudgetRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(userId: string): Promise<BudgetOutputDTO[]> {
    const budgets = await this.budgetRepository.findAllByUserId(userId);
    return Promise.all(
      budgets.map(async (budget) => {
        const summary = await computeBudgetSummary(budget, this.transactionRepository);
        return toBudgetOutputDTO(budget, summary);
      })
    );
  }
}
