import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import { ChangePasswordInputDTO } from "../../dtos/UserDTO";
import { IPasswordHasher } from "../../interfaces/IPasswordHasher";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  async execute(input: ChangePasswordInputDTO): Promise<void> {
    if (typeof input.password !== "string" || input.password.length === 0) {
      throw new ValidationError("Password is required.");
    }

    const existing = await this.userRepository.findById(input.userId);
    if (!existing) {
      throw new NotFoundError("User not found.");
    }

    const hashedPassword = await this.passwordHasher.hash(input.password);
    await this.userRepository.update(existing.withPasswordHash(hashedPassword));
  }
}
