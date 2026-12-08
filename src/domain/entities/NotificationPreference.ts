import { ValidationError } from "../errors/ValidationError";
import { validateReminderTime } from "../value-objects/ReminderTime";
import { DEFAULT_TIMEZONE, validateTimezone } from "../value-objects/Timezone";

export const DEFAULT_BREAKFAST_TIME = "08:00";
export const DEFAULT_LUNCH_TIME = "12:30";
export const DEFAULT_DINNER_TIME = "19:00";
export const DEFAULT_MONTHLY_ANALYSIS_TIME = "09:00";

export interface NotificationPreferenceProps {
  id?: string;
  userId: string;
  timezone: string;
  mealRemindersEnabled: boolean;
  breakfastTime: string;
  lunchTime: string;
  dinnerTime: string;
  monthlyAnalysisEnabled: boolean;
  monthlyAnalysisTime: string;
  lastBreakfastSentDate?: string | null;
  lastLunchSentDate?: string | null;
  lastDinnerSentDate?: string | null;
  lastMonthlyAnalysisSentMonth?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateNotificationPreferenceProps {
  id?: string;
  userId: string;
  timezone?: string;
  mealRemindersEnabled?: boolean;
  breakfastTime?: string;
  lunchTime?: string;
  dinnerTime?: string;
  monthlyAnalysisEnabled?: boolean;
  monthlyAnalysisTime?: string;
}

export interface UpdateNotificationPreferenceProps {
  timezone?: string;
  mealRemindersEnabled?: boolean;
  breakfastTime?: string;
  lunchTime?: string;
  dinnerTime?: string;
  monthlyAnalysisEnabled?: boolean;
  monthlyAnalysisTime?: string;
}

export class NotificationPreference {
  public readonly id?: string;
  public readonly userId: string;
  public readonly timezone: string;
  public readonly mealRemindersEnabled: boolean;
  public readonly breakfastTime: string;
  public readonly lunchTime: string;
  public readonly dinnerTime: string;
  public readonly monthlyAnalysisEnabled: boolean;
  public readonly monthlyAnalysisTime: string;
  public readonly lastBreakfastSentDate: string | null;
  public readonly lastLunchSentDate: string | null;
  public readonly lastDinnerSentDate: string | null;
  public readonly lastMonthlyAnalysisSentMonth: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: NotificationPreferenceProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.timezone = props.timezone;
    this.mealRemindersEnabled = props.mealRemindersEnabled;
    this.breakfastTime = props.breakfastTime;
    this.lunchTime = props.lunchTime;
    this.dinnerTime = props.dinnerTime;
    this.monthlyAnalysisEnabled = props.monthlyAnalysisEnabled;
    this.monthlyAnalysisTime = props.monthlyAnalysisTime;
    this.lastBreakfastSentDate = props.lastBreakfastSentDate ?? null;
    this.lastLunchSentDate = props.lastLunchSentDate ?? null;
    this.lastDinnerSentDate = props.lastDinnerSentDate ?? null;
    this.lastMonthlyAnalysisSentMonth = props.lastMonthlyAnalysisSentMonth ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(
    props: CreateNotificationPreferenceProps,
    defaultTimezone: string = DEFAULT_TIMEZONE
  ): NotificationPreference {
    if (typeof props.userId !== "string" || props.userId.trim().length === 0) {
      throw new ValidationError("User ID is required.");
    }

    const timezone = validateTimezone(props.timezone ?? defaultTimezone);
    const breakfastTime = validateReminderTime(
      props.breakfastTime ?? DEFAULT_BREAKFAST_TIME,
      "breakfastTime"
    );
    const lunchTime = validateReminderTime(props.lunchTime ?? DEFAULT_LUNCH_TIME, "lunchTime");
    const dinnerTime = validateReminderTime(props.dinnerTime ?? DEFAULT_DINNER_TIME, "dinnerTime");
    const monthlyAnalysisTime = validateReminderTime(
      props.monthlyAnalysisTime ?? DEFAULT_MONTHLY_ANALYSIS_TIME,
      "monthlyAnalysisTime"
    );

    return new NotificationPreference({
      id: props.id,
      userId: props.userId.trim(),
      timezone,
      mealRemindersEnabled: props.mealRemindersEnabled ?? true,
      breakfastTime,
      lunchTime,
      dinnerTime,
      monthlyAnalysisEnabled: props.monthlyAnalysisEnabled ?? true,
      monthlyAnalysisTime,
    });
  }

  static reconstitute(props: NotificationPreferenceProps): NotificationPreference {
    return new NotificationPreference(props);
  }

  withUpdates(updates: UpdateNotificationPreferenceProps): NotificationPreference {
    const timezone =
      updates.timezone !== undefined ? validateTimezone(updates.timezone) : this.timezone;
    const mealRemindersEnabled =
      updates.mealRemindersEnabled !== undefined
        ? Boolean(updates.mealRemindersEnabled)
        : this.mealRemindersEnabled;
    const breakfastTime =
      updates.breakfastTime !== undefined
        ? validateReminderTime(updates.breakfastTime, "breakfastTime")
        : this.breakfastTime;
    const lunchTime =
      updates.lunchTime !== undefined
        ? validateReminderTime(updates.lunchTime, "lunchTime")
        : this.lunchTime;
    const dinnerTime =
      updates.dinnerTime !== undefined
        ? validateReminderTime(updates.dinnerTime, "dinnerTime")
        : this.dinnerTime;
    const monthlyAnalysisEnabled =
      updates.monthlyAnalysisEnabled !== undefined
        ? Boolean(updates.monthlyAnalysisEnabled)
        : this.monthlyAnalysisEnabled;
    const monthlyAnalysisTime =
      updates.monthlyAnalysisTime !== undefined
        ? validateReminderTime(updates.monthlyAnalysisTime, "monthlyAnalysisTime")
        : this.monthlyAnalysisTime;

    return new NotificationPreference({
      id: this.id,
      userId: this.userId,
      timezone,
      mealRemindersEnabled,
      breakfastTime,
      lunchTime,
      dinnerTime,
      monthlyAnalysisEnabled,
      monthlyAnalysisTime,
      lastBreakfastSentDate: this.lastBreakfastSentDate,
      lastLunchSentDate: this.lastLunchSentDate,
      lastDinnerSentDate: this.lastDinnerSentDate,
      lastMonthlyAnalysisSentMonth: this.lastMonthlyAnalysisSentMonth,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  withSentMarkers(markers: {
    lastBreakfastSentDate?: string | null;
    lastLunchSentDate?: string | null;
    lastDinnerSentDate?: string | null;
    lastMonthlyAnalysisSentMonth?: string | null;
  }): NotificationPreference {
    return new NotificationPreference({
      id: this.id,
      userId: this.userId,
      timezone: this.timezone,
      mealRemindersEnabled: this.mealRemindersEnabled,
      breakfastTime: this.breakfastTime,
      lunchTime: this.lunchTime,
      dinnerTime: this.dinnerTime,
      monthlyAnalysisEnabled: this.monthlyAnalysisEnabled,
      monthlyAnalysisTime: this.monthlyAnalysisTime,
      lastBreakfastSentDate:
        markers.lastBreakfastSentDate !== undefined
          ? markers.lastBreakfastSentDate
          : this.lastBreakfastSentDate,
      lastLunchSentDate:
        markers.lastLunchSentDate !== undefined
          ? markers.lastLunchSentDate
          : this.lastLunchSentDate,
      lastDinnerSentDate:
        markers.lastDinnerSentDate !== undefined
          ? markers.lastDinnerSentDate
          : this.lastDinnerSentDate,
      lastMonthlyAnalysisSentMonth:
        markers.lastMonthlyAnalysisSentMonth !== undefined
          ? markers.lastMonthlyAnalysisSentMonth
          : this.lastMonthlyAnalysisSentMonth,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }
}
