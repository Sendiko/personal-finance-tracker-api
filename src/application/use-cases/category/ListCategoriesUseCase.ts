import { CategoryOutputDTO, toCategoryOutputDTO } from "../../dtos/CategoryDTO";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";

export class ListCategoriesUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(userId: string): Promise<CategoryOutputDTO[]> {
    const results = await this.categoryRepository.findAllByUserId(userId);
    return results.map((item) => toCategoryOutputDTO(item.category, item.transactions));
  }
}
