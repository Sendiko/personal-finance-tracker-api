import { DeviceToken } from "../../../domain/entities/DeviceToken";
import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { DEFAULT_TIMEZONE } from "../../../domain/value-objects/Timezone";
import {
  DeviceTokenOutputDTO,
  RegisterDeviceTokenInputDTO,
  toDeviceTokenDTO,
} from "../../dtos/NotificationDTO";
import { IDeviceTokenRepository } from "../../interfaces/IDeviceTokenRepository";
import { INotificationPreferenceRepository } from "../../interfaces/INotificationPreferenceRepository";

export class RegisterDeviceTokenUseCase {
  constructor(
    private readonly deviceTokenRepository: IDeviceTokenRepository,
    private readonly notificationPreferenceRepository: INotificationPreferenceRepository,
    private readonly defaultTimezone: string = DEFAULT_TIMEZONE
  ) {}

  async execute(input: RegisterDeviceTokenInputDTO): Promise<DeviceTokenOutputDTO> {
    const deviceToken = DeviceToken.create({
      userId: input.userId,
      token: input.token,
      platform: input.platform,
      deviceName: input.deviceName,
    });

    const existingPreference = await this.notificationPreferenceRepository.findByUserId(
      input.userId
    );
    if (!existingPreference) {
      const preference = NotificationPreference.create(
        {
          userId: input.userId,
          timezone: input.timezone,
        },
        this.defaultTimezone
      );
      await this.notificationPreferenceRepository.upsert(preference);
    } else if (input.timezone !== undefined) {
      const updatedPreference = existingPreference.withUpdates({ timezone: input.timezone });
      await this.notificationPreferenceRepository.upsert(updatedPreference);
    }

    const saved = await this.deviceTokenRepository.upsert(deviceToken);
    return toDeviceTokenDTO(saved);
  }
}
