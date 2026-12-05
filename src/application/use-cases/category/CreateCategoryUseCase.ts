import { Category } from "../../../domain/entities/Category";
import {
  CategoryOutputDTO,
  CreateCategoryInputDTO,
  toCategoryOutputDTO,
} from "../../dtos/CategoryDTO";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(input: CreateCategoryInputDTO): Promise<CategoryOutputDTO> {
    const category = Category.create({
      name: input.name,
      description: input.description,
      userId: input.userId,
      budget: input.budget,
      color: input.color,
      icon: input.icon,
    });

    const saved = await this.categoryRepository.create(category);
    return toCategoryOutputDTO(saved);
  }
}
