import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";

export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(input: { id: string; userId: string }): Promise<void> {
    const existing = await this.categoryRepository.findById(input.id);
    if (!existing || existing.userId !== input.userId) {
      throw new NotFoundError("Category not found.");
    }

    await this.categoryRepository.delete(input.id);
  }
}
