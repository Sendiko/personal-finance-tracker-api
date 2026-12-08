import { NotificationPreference } from "../../domain/entities/NotificationPreference";

export interface INotificationPreferenceRepository {
  findByUserId(userId: string): Promise<NotificationPreference | null>;
  findAll(): Promise<NotificationPreference[]>;
  upsert(preference: NotificationPreference): Promise<NotificationPreference>;
}
