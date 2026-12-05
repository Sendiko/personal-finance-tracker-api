import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { IBudgetRepository } from "../../interfaces/IBudgetRepository";

export class DeleteBudgetUseCase {
  constructor(private readonly budgetRepository: IBudgetRepository) {}

  async execute(input: { id: string; userId: string }): Promise<void> {
    const existing = await this.budgetRepository.findByIdAndUserId(input.id, input.userId);
    if (!existing) {
      throw new NotFoundError("Budget not found.");
    }

    await this.budgetRepository.delete(input.id);
  }
}
