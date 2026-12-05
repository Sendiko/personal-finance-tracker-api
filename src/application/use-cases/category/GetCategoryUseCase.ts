import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { CategoryOutputDTO, toCategoryOutputDTO } from "../../dtos/CategoryDTO";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";

export class GetCategoryUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(input: { id: string; userId: string }): Promise<CategoryOutputDTO> {
    const result = await this.categoryRepository.findByIdWithTransactions(input.id);
    if (!result || result.category.userId !== input.userId) {
      throw new NotFoundError("Category not found.");
    }

    return toCategoryOutputDTO(result.category, result.transactions);
  }
}
