import { BudgetSummary } from "../../../domain/entities/Budget";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { getTodayDateOnly } from "../../../domain/value-objects/DateRange";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { computeBudgetSummary } from "./computeBudgetSummary";

export class GetTodayBudgetUseCase {
  constructor(
    private readonly budgetRepository: IBudgetRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(input: { userId: string; today?: string }): Promise<BudgetSummary> {
    const today = input.today ?? getTodayDateOnly();
    const budget = await this.budgetRepository.findActiveForDate(input.userId, today);
    if (!budget) {
      throw new NotFoundError("Budget not found.");
    }

    return computeBudgetSummary(budget, this.transactionRepository, today);
  }
}
