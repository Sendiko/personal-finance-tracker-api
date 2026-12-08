import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { DEFAULT_TIMEZONE, getLocalDateTimeParts } from "../../../domain/value-objects/Timezone";
import { ProcessScheduledNotificationsOutputDTO } from "../../dtos/NotificationDTO";
import { IDeviceTokenRepository } from "../../interfaces/IDeviceTokenRepository";
import { INotificationPreferenceRepository } from "../../interfaces/INotificationPreferenceRepository";
import {
  IPushNotificationService,
  PushNotificationPayload,
} from "../../interfaces/IPushNotificationService";

const FULL_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface DueNotification {
  kind: "breakfast" | "lunch" | "dinner" | "monthly_analysis";
  payload: PushNotificationPayload;
}

function buildDueNotifications(
  preference: NotificationPreference,
  now: Date
): { due: DueNotification[]; localDate: string; localMonth: string } {
  const local = getLocalDateTimeParts(now, preference.timezone);
  const due: DueNotification[] = [];

  if (preference.mealRemindersEnabled) {
    if (
      local.timeString === preference.breakfastTime &&
      preference.lastBreakfastSentDate !== local.dateString
    ) {
      due.push({
        kind: "breakfast",
        payload: {
          title: "Good morning! Breakfast time",
          body: "Don't forget to log your breakfast expenses and stay on top of your budget.",
          data: {
            type: "meal_reminder",
            meal: "breakfast",
            route: "/transactions/new",
          },
        },
      });
    }

    if (
      local.timeString === preference.lunchTime &&
      preference.lastLunchSentDate !== local.dateString
    ) {
      due.push({
        kind: "lunch",
        payload: {
          title: "Lunch break check-in",
          body: "Had lunch? Take a quick moment to record your spending.",
          data: {
            type: "meal_reminder",
            meal: "lunch",
            route: "/transactions/new",
          },
        },
      });
    }

    if (
      local.timeString === preference.dinnerTime &&
      preference.lastDinnerSentDate !== local.dateString
    ) {
      due.push({
        kind: "dinner",
        payload: {
          title: "Evening finance wrap-up",
          body: "Log your dinner and any remaining transactions from today.",
          data: {
            type: "meal_reminder",
            meal: "dinner",
            route: "/transactions/new",
          },
        },
      });
    }
  }

  if (
    preference.monthlyAnalysisEnabled &&
    local.day === 1 &&
    local.timeString === preference.monthlyAnalysisTime &&
    preference.lastMonthlyAnalysisSentMonth !== local.monthString
  ) {
    const prevMonth = local.month === 1 ? 12 : local.month - 1;
    const prevYear = local.month === 1 ? local.year - 1 : local.year;
    const prevMonthName = FULL_MONTH_NAMES[prevMonth - 1];
    const prevMonthPadded = String(prevMonth).padStart(2, "0");

    due.push({
      kind: "monthly_analysis",
      payload: {
        title: `Your ${prevMonthName} analysis is ready!`,
        body: `See how you spent in ${prevMonthName} ${prevYear} and plan ahead for the new month.`,
        data: {
          type: "monthly_analysis",
          month: `${prevYear}-${prevMonthPadded}`,
          year: String(prevYear),
          monthNumber: String(prevMonth),
          route: "/analysis",
        },
      },
    });
  }

  return {
    due,
    localDate: local.dateString,
    localMonth: local.monthString,
  };
}

export class ProcessScheduledNotificationsUseCase {
  constructor(
    private readonly deviceTokenRepository: IDeviceTokenRepository,
    private readonly notificationPreferenceRepository: INotificationPreferenceRepository,
    private readonly pushNotificationService: IPushNotificationService,
    private readonly defaultTimezone: string = DEFAULT_TIMEZONE
  ) {}

  async execute(now: Date = new Date()): Promise<ProcessScheduledNotificationsOutputDTO> {
    if (!this.pushNotificationService.isConfigured()) {
      return {
        checkedUsers: 0,
        notificationsSent: 0,
        invalidTokensRemoved: 0,
      };
    }

    const [allTokens, allPreferences] = await Promise.all([
      this.deviceTokenRepository.findAll(),
      this.notificationPreferenceRepository.findAll(),
    ]);

    const tokensByUser = new Map<string, string[]>();
    for (const deviceToken of allTokens) {
      const existing = tokensByUser.get(deviceToken.userId);
      if (existing) {
        existing.push(deviceToken.token);
      } else {
        tokensByUser.set(deviceToken.userId, [deviceToken.token]);
      }
    }

    if (tokensByUser.size === 0) {
      return {
        checkedUsers: 0,
        notificationsSent: 0,
        invalidTokensRemoved: 0,
      };
    }

    const prefByUser = new Map<string, NotificationPreference>();
    for (const pref of allPreferences) {
      prefByUser.set(pref.userId, pref);
    }

    let notificationsSent = 0;
    let invalidTokensRemoved = 0;

    for (const [userId, userTokens] of tokensByUser.entries()) {
      let preference =
        prefByUser.get(userId) ??
        NotificationPreference.create({ userId }, this.defaultTimezone);

      const { due, localDate, localMonth } = buildDueNotifications(preference, now);
      if (due.length === 0) {
        continue;
      }

      let activeTokens = [...userTokens];
      let preferenceDirty = false;

      for (const item of due) {
        if (activeTokens.length === 0) {
          break;
        }

        const result = await this.pushNotificationService.sendToTokens(activeTokens, item.payload);

        if (result.invalidTokens.length > 0) {
          const invalidSet = new Set(result.invalidTokens);
          activeTokens = activeTokens.filter((t) => !invalidSet.has(t));
          invalidTokensRemoved += await this.deviceTokenRepository.deleteByTokens(
            result.invalidTokens
          );
        }

        if (result.successCount > 0) {
          notificationsSent += 1;
          preferenceDirty = true;

          if (item.kind === "breakfast") {
            preference = preference.withSentMarkers({ lastBreakfastSentDate: localDate });
          } else if (item.kind === "lunch") {
            preference = preference.withSentMarkers({ lastLunchSentDate: localDate });
          } else if (item.kind === "dinner") {
            preference = preference.withSentMarkers({ lastDinnerSentDate: localDate });
          } else if (item.kind === "monthly_analysis") {
            preference = preference.withSentMarkers({
              lastMonthlyAnalysisSentMonth: localMonth,
            });
          }
        }
      }

      if (preferenceDirty) {
        await this.notificationPreferenceRepository.upsert(preference);
      }
    }

    return {
      checkedUsers: tokensByUser.size,
      notificationsSent,
      invalidTokensRemoved,
    };
  }
}
