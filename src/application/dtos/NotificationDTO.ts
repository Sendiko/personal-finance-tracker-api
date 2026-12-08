import { DeviceToken } from "../../domain/entities/DeviceToken";
import { NotificationPreference } from "../../domain/entities/NotificationPreference";
import { DevicePlatform } from "../../domain/value-objects/DevicePlatform";

export interface RegisterDeviceTokenInputDTO {
  userId: string;
  token: string;
  platform: string;
  deviceName?: string | null;
  timezone?: string;
}

export interface UnregisterDeviceTokenInputDTO {
  userId: string;
  token: string;
}

export interface DeviceTokenOutputDTO {
  id: string;
  userId: string;
  token: string;
  platform: DevicePlatform;
  deviceName: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateNotificationPreferenceInputDTO {
  userId: string;
  timezone?: string;
  mealRemindersEnabled?: boolean;
  breakfastTime?: string;
  lunchTime?: string;
  dinnerTime?: string;
  monthlyAnalysisEnabled?: boolean;
  monthlyAnalysisTime?: string;
}

export interface NotificationPreferenceOutputDTO {
  id?: string;
  userId: string;
  timezone: string;
  mealRemindersEnabled: boolean;
  breakfastTime: string;
  lunchTime: string;
  dinnerTime: string;
  monthlyAnalysisEnabled: boolean;
  monthlyAnalysisTime: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SendTestNotificationInputDTO {
  userId: string;
  title?: string;
  body?: string;
}

export interface SendTestNotificationOutputDTO {
  configured: boolean;
  targetedDevices: number;
  successCount: number;
  failureCount: number;
  invalidTokensRemoved: number;
}

export interface ProcessScheduledNotificationsOutputDTO {
  checkedUsers: number;
  notificationsSent: number;
  invalidTokensRemoved: number;
}

export function toDeviceTokenDTO(entity: DeviceToken): DeviceTokenOutputDTO {
  return {
    id: entity.id!,
    userId: entity.userId,
    token: entity.token,
    platform: entity.platform,
    deviceName: entity.deviceName,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

export function toNotificationPreferenceDTO(
  entity: NotificationPreference
): NotificationPreferenceOutputDTO {
  return {
    id: entity.id,
    userId: entity.userId,
    timezone: entity.timezone,
    mealRemindersEnabled: entity.mealRemindersEnabled,
    breakfastTime: entity.breakfastTime,
    lunchTime: entity.lunchTime,
    dinnerTime: entity.dinnerTime,
    monthlyAnalysisEnabled: entity.monthlyAnalysisEnabled,
    monthlyAnalysisTime: entity.monthlyAnalysisTime,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}
