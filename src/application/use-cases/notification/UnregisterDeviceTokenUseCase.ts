import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { ValidationError } from "../../../domain/errors/ValidationError";
import { UnregisterDeviceTokenInputDTO } from "../../dtos/NotificationDTO";
import { IDeviceTokenRepository } from "../../interfaces/IDeviceTokenRepository";

export class UnregisterDeviceTokenUseCase {
  constructor(private readonly deviceTokenRepository: IDeviceTokenRepository) {}

  async execute(input: UnregisterDeviceTokenInputDTO): Promise<void> {
    if (typeof input.token !== "string" || input.token.trim().length === 0) {
      throw new ValidationError("FCM device token is required.");
    }

    const deleted = await this.deviceTokenRepository.deleteByToken(
      input.token.trim(),
      input.userId
    );
    if (!deleted) {
      throw new NotFoundError("Device token not found.");
    }
  }
}
