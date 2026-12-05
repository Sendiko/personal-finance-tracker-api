import { User } from "../../../domain/entities/User";
import { ConflictError } from "../../../domain/errors/ConflictError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import { Email } from "../../../domain/value-objects/Email";
import {
  RegisterUserInputDTO,
  toUserOutputDTO,
  UserOutputDTO,
} from "../../dtos/UserDTO";
import { IPasswordHasher } from "../../interfaces/IPasswordHasher";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  async execute(input: RegisterUserInputDTO): Promise<UserOutputDTO> {
    const email = Email.create(input.email);
    if (typeof input.password !== "string" || input.password.length === 0) {
      throw new ValidationError("Password is required.");
    }

    const existingUser = await this.userRepository.findByEmail(email.toString());
    if (existingUser) {
      throw new ConflictError("Email is already registered.");
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = User.create({
      name: input.name,
      email: email.toString(),
      passwordHash,
    });

    const saved = await this.userRepository.create(user);
    return toUserOutputDTO(saved);
  }
}
