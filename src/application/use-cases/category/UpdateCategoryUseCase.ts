import { NotFoundError } from "../../../domain/errors/NotFoundError";
import {
  CategoryOutputDTO,
  toCategoryOutputDTO,
  UpdateCategoryInputDTO,
} from "../../dtos/CategoryDTO";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";

export class UpdateCategoryUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(input: UpdateCategoryInputDTO): Promise<CategoryOutputDTO> {
    const existing = await this.categoryRepository.findById(input.id);
    if (!existing || existing.userId !== input.userId) {
      throw new NotFoundError("Category not found.");
    }

    const updated = existing.withUpdates({
      name: input.name,
      description: input.description,
      budget: input.budget,
      color: input.color,
      icon: input.icon,
    });

    const saved = await this.categoryRepository.update(updated);
    return toCategoryOutputDTO(saved);
  }
}
