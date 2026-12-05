import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { UnauthorizedError } from "../../../domain/errors/UnauthorizedError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import {
  LoginOutputDTO,
  LoginUserInputDTO,
  toUserOutputDTO,
} from "../../dtos/UserDTO";
import { IPasswordHasher } from "../../interfaces/IPasswordHasher";
import { ITokenService } from "../../interfaces/ITokenService";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService
  ) {}

  async execute(input: LoginUserInputDTO): Promise<LoginOutputDTO> {
    if (typeof input.password !== "string" || input.password.length === 0) {
      throw new ValidationError("Password is required.");
    }

    let user = null;
    if (input.email && input.email.trim().length > 0) {
      user = await this.userRepository.findByEmail(input.email.trim());
    } else if (input.name && input.name.trim().length > 0) {
      user = await this.userRepository.findByName(input.name.trim());
    } else {
      throw new ValidationError("Name or email is required.");
    }

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const match = await this.passwordHasher.compare(input.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedError("Invalid password.");
    }

    const token = this.tokenService.sign({
      sub: user.id!,
      id: user.id!,
      name: user.name,
      email: user.email.toString(),
    });

    const updatedUser = await this.userRepository.update(user.withToken(token));
    return {
      ...toUserOutputDTO(updatedUser),
      token,
    };
  }
}
