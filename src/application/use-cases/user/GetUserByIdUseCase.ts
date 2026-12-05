import { NotFoundError } from "../../../domain/errors/NotFoundError";
import {
  toUserWithRelationsDTO,
  UserWithRelationsDTO,
} from "../../dtos/UserDTO";
import { IUserRepository } from "../../interfaces/IUserRepository";

export class GetUserByIdUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(id: string): Promise<UserWithRelationsDTO> {
    const result = await this.userRepository.findByIdWithRelations(id);
    if (!result) {
      throw new NotFoundError("User not found.");
    }

    return toUserWithRelationsDTO(result);
  }
}
