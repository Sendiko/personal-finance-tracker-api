import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class DeleteUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<void> {
    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new NotFoundError("User not found.");
    }

    await this.userRepository.delete(userId);
  }
}
