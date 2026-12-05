import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import { UserSummaryDTO } from "../../dtos/UserDTO";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class GetUserByEmailUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(email: string | undefined): Promise<UserSummaryDTO> {
    if (!email || email.trim().length === 0) {
      throw new ValidationError("Email query parameter is required.");
    }

    const user = await this.userRepository.findByEmail(email.trim());
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    return {
      id: user.id!,
      name: user.name,
      email: user.email.toString(),
    };
  }
}
