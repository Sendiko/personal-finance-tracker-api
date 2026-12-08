import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { DEFAULT_TIMEZONE } from "../../../domain/value-objects/Timezone";
import {
  NotificationPreferenceOutputDTO,
  toNotificationPreferenceDTO,
} from "../../dtos/NotificationDTO";
import { INotificationPreferenceRepository } from "../../interfaces/INotificationPreferenceRepository";

export class GetNotificationPreferenceUseCase {
  constructor(
    private readonly notificationPreferenceRepository: INotificationPreferenceRepository,
    private readonly defaultTimezone: string = DEFAULT_TIMEZONE
  ) {}

  async execute(userId: string): Promise<NotificationPreferenceOutputDTO> {
    const existing = await this.notificationPreferenceRepository.findByUserId(userId);
    if (existing) {
      return toNotificationPreferenceDTO(existing);
    }

    const defaults = NotificationPreference.create({ userId }, this.defaultTimezone);
    return toNotificationPreferenceDTO(defaults);
  }
}
