import { INotificationPreferenceRepository } from "../../../application/interfaces/INotificationPreferenceRepository";
import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { NotificationPreferenceModel } from "../models/NotificationPreferenceModel";
import { toNotificationPreferenceEntity } from "./mappers";

export class SequelizeNotificationPreferenceRepository
  implements INotificationPreferenceRepository
{
  async findByUserId(userId: string): Promise<NotificationPreference | null> {
    const model = await NotificationPreferenceModel.findOne({ where: { userId } });
    return model ? toNotificationPreferenceEntity(model) : null;
  }

  async findAll(): Promise<NotificationPreference[]> {
    const models = await NotificationPreferenceModel.findAll();
    return models.map(toNotificationPreferenceEntity);
  }

  async upsert(preference: NotificationPreference): Promise<NotificationPreference> {
    const existing = await NotificationPreferenceModel.findOne({
      where: { userId: preference.userId },
    });

    if (existing) {
      await existing.update({
        timezone: preference.timezone,
        mealRemindersEnabled: preference.mealRemindersEnabled,
        breakfastTime: preference.breakfastTime,
        lunchTime: preference.lunchTime,
        dinnerTime: preference.dinnerTime,
        monthlyAnalysisEnabled: preference.monthlyAnalysisEnabled,
        monthlyAnalysisTime: preference.monthlyAnalysisTime,
        lastBreakfastSentDate: preference.lastBreakfastSentDate,
        lastLunchSentDate: preference.lastLunchSentDate,
        lastDinnerSentDate: preference.lastDinnerSentDate,
        lastMonthlyAnalysisSentMonth: preference.lastMonthlyAnalysisSentMonth,
      });
      await existing.reload();
      return toNotificationPreferenceEntity(existing);
    }

    const created = await NotificationPreferenceModel.create({
      userId: preference.userId,
      timezone: preference.timezone,
      mealRemindersEnabled: preference.mealRemindersEnabled,
      breakfastTime: preference.breakfastTime,
      lunchTime: preference.lunchTime,
      dinnerTime: preference.dinnerTime,
      monthlyAnalysisEnabled: preference.monthlyAnalysisEnabled,
      monthlyAnalysisTime: preference.monthlyAnalysisTime,
      lastBreakfastSentDate: preference.lastBreakfastSentDate,
      lastLunchSentDate: preference.lastLunchSentDate,
      lastDinnerSentDate: preference.lastDinnerSentDate,
      lastMonthlyAnalysisSentMonth: preference.lastMonthlyAnalysisSentMonth,
    });
    return toNotificationPreferenceEntity(created);
  }
}
