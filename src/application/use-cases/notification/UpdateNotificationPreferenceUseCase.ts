import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { DEFAULT_TIMEZONE } from "../../../domain/value-objects/Timezone";
import {
  NotificationPreferenceOutputDTO,
  toNotificationPreferenceDTO,
  UpdateNotificationPreferenceInputDTO,
} from "../../dtos/NotificationDTO";
import { INotificationPreferenceRepository } from "../../interfaces/INotificationPreferenceRepository";

export class UpdateNotificationPreferenceUseCase {
  constructor(
    private readonly notificationPreferenceRepository: INotificationPreferenceRepository,
    private readonly defaultTimezone: string = DEFAULT_TIMEZONE
  ) {}

  async execute(
    input: UpdateNotificationPreferenceInputDTO
  ): Promise<NotificationPreferenceOutputDTO> {
    const existing = await this.notificationPreferenceRepository.findByUserId(input.userId);
    const next = existing
      ? existing.withUpdates({
          timezone: input.timezone,
          mealRemindersEnabled: input.mealRemindersEnabled,
          breakfastTime: input.breakfastTime,
          lunchTime: input.lunchTime,
          dinnerTime: input.dinnerTime,
          monthlyAnalysisEnabled: input.monthlyAnalysisEnabled,
          monthlyAnalysisTime: input.monthlyAnalysisTime,
        })
      : NotificationPreference.create(
          {
            userId: input.userId,
            timezone: input.timezone,
            mealRemindersEnabled: input.mealRemindersEnabled,
            breakfastTime: input.breakfastTime,
            lunchTime: input.lunchTime,
            dinnerTime: input.dinnerTime,
            monthlyAnalysisEnabled: input.monthlyAnalysisEnabled,
            monthlyAnalysisTime: input.monthlyAnalysisTime,
          },
          this.defaultTimezone
        );

    const saved = await this.notificationPreferenceRepository.upsert(next);
    return toNotificationPreferenceDTO(saved);
  }
}
