import { DeviceTokenOutputDTO, toDeviceTokenDTO } from "../../dtos/NotificationDTO";
import { IDeviceTokenRepository } from "../../interfaces/IDeviceTokenRepository";

export class ListDeviceTokensUseCase {
  constructor(private readonly deviceTokenRepository: IDeviceTokenRepository) {}

  async execute(userId: string): Promise<DeviceTokenOutputDTO[]> {
    const tokens = await this.deviceTokenRepository.findAllByUserId(userId);
    return tokens.map(toDeviceTokenDTO);
  }
}
