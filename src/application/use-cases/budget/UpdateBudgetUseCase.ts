import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import {
  BudgetOutputDTO,
  toBudgetOutputDTO,
  UpdateBudgetInputDTO,
} from "../../dtos/BudgetDTO";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IWalletRepository } from "../../interfaces/IWalletRepository";
import { computeBudgetSummary } from "./computeBudgetSummary";

export class UpdateBudgetUseCase {
  constructor(
    private readonly budgetRepository: IBudgetRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly transactionRepository: ITransactionRepository
  ) {}

  async execute(input: UpdateBudgetInputDTO): Promise<BudgetOutputDTO> {
    const existing = await this.budgetRepository.findByIdAndUserId(input.id, input.userId);
    if (!existing) {
      throw new NotFoundError("Budget not found.");
    }

    const updated = existing.withUpdates({
      amount: input.amount !== undefined ? Number(input.amount) : undefined,
      startDate: input.startDate,
      endDate: input.endDate,
      walletId: input.walletId,
    });

    if (updated.walletId !== null) {
      const wallet = await this.walletRepository.findById(updated.walletId);
      if (!wallet || wallet.userId !== input.userId) {
        throw new ValidationError("Wallet not found for this user.");
      }
    }

    const saved = await this.budgetRepository.update(updated);
    const summary = await computeBudgetSummary(saved, this.transactionRepository);
    return toBudgetOutputDTO(saved, summary);
  }
}
