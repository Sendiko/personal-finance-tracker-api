import { Budget } from "../../../domain/entities/Budget";
import { ValidationError } from "../../../domain/errors/ValidationError";
import {
  BudgetOutputDTO,
  CreateBudgetInputDTO,
  toBudgetOutputDTO,
} from "../../dtos/BudgetDTO";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IWalletRepository } from "../../interfaces/IWalletRepository";
import { computeBudgetSummary } from "./computeBudgetSummary";

export class CreateBudgetUseCase {
  constructor(
    private readonly budgetRepository: IBudgetRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(input: CreateBudgetInputDTO): Promise<BudgetOutputDTO> {
    const budget = Budget.create({
      amount: Number(input.amount),
      startDate: input.startDate,
      endDate: input.endDate,
      userId: input.userId,
      walletId: input.walletId ?? null,
    });

    if (budget.walletId !== null) {
      const wallet = await this.walletRepository.findById(budget.walletId);
      if (!wallet || wallet.userId !== input.userId) {
        throw new ValidationError("Wallet not found for this user.");
      }
    }

    const saved = await this.budgetRepository.create(budget);
    const summary = await computeBudgetSummary(saved, this.transactionRepository);
    return toBudgetOutputDTO(saved, summary);
  }
}
