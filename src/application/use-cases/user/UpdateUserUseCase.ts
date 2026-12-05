import { ConflictError } from "../../../domain/errors/ConflictError";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { Email } from "../../../domain/value-objects/Email";
import {
  toUserOutputDTO,
  UpdateUserInputDTO,
  UserOutputDTO,
} from "../../dtos/UserDTO";
import { IPasswordHasher } from "../../interfaces/IPasswordHasher";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class UpdateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  async execute(input: UpdateUserInputDTO): Promise<UserOutputDTO> {
    const existing = await this.userRepository.findById(input.userId);
    if (!existing) {
      throw new NotFoundError("User not found.");
    }

    if (input.email !== undefined) {
      const normalizedEmail = Email.create(input.email).toString();
      if (normalizedEmail.toLowerCase() !== existing.email.toString().toLowerCase()) {
        const duplicate = await this.userRepository.findByEmail(normalizedEmail);
        if (duplicate && duplicate.id !== existing.id) {
          throw new ConflictError("Email is already registered.");
        }
      }
    }

    const passwordHash =
      input.password !== undefined && input.password.length > 0
        ? await this.passwordHasher.hash(input.password)
        : undefined;

    const updatedEntity = existing.withUpdates({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const saved = await this.userRepository.update(updatedEntity);
    return toUserOutputDTO(saved);
  }
}
