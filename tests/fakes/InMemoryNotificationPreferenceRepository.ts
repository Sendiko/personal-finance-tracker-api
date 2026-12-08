import { INotificationPreferenceRepository } from "../../src/application/interfaces/INotificationPreferenceRepository";
import { NotificationPreference } from "../../src/domain/entities/NotificationPreference";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryNotificationPreferenceRepository
  implements INotificationPreferenceRepository
{
  constructor(private readonly store: InMemoryStore) {}

  async findByUserId(userId: string): Promise<NotificationPreference | null> {
    for (const pref of this.store.notificationPreferences.values()) {
      if (pref.userId === userId) {
        return pref;
      }
    }
    return null;
  }

  async findAll(): Promise<NotificationPreference[]> {
    return Array.from(this.store.notificationPreferences.values());
  }

  async upsert(preference: NotificationPreference): Promise<NotificationPreference> {
    const existing = await this.findByUserId(preference.userId);
    const id = existing?.id ?? preference.id ?? this.store.nextId("notif-pref");
    const saved = NotificationPreference.reconstitute({
      id,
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
      createdAt: existing?.createdAt ?? preference.createdAt,
      updatedAt: new Date(),
    });
    this.store.notificationPreferences.set(id, saved);
    return saved;
  }
}
