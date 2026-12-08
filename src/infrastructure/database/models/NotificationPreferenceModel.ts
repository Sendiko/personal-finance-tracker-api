import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import {
  DEFAULT_BREAKFAST_TIME,
  DEFAULT_DINNER_TIME,
  DEFAULT_LUNCH_TIME,
  DEFAULT_MONTHLY_ANALYSIS_TIME,
} from "../../../domain/entities/NotificationPreference";
import { DEFAULT_TIMEZONE } from "../../../domain/value-objects/Timezone";
import { sequelize } from "../sequelize";

export interface NotificationPreferenceAttributes {
  id: string;
  userId: string;
  timezone: string;
  mealRemindersEnabled: boolean;
  breakfastTime: string;
  lunchTime: string;
  dinnerTime: string;
  monthlyAnalysisEnabled: boolean;
  monthlyAnalysisTime: string;
  lastBreakfastSentDate: string | null;
  lastLunchSentDate: string | null;
  lastDinnerSentDate: string | null;
  lastMonthlyAnalysisSentMonth: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type NotificationPreferenceCreationAttributes = Optional<
  NotificationPreferenceAttributes,
  | "id"
  | "timezone"
  | "mealRemindersEnabled"
  | "breakfastTime"
  | "lunchTime"
  | "dinnerTime"
  | "monthlyAnalysisEnabled"
  | "monthlyAnalysisTime"
  | "lastBreakfastSentDate"
  | "lastLunchSentDate"
  | "lastDinnerSentDate"
  | "lastMonthlyAnalysisSentMonth"
  | "createdAt"
  | "updatedAt"
>;

export class NotificationPreferenceModel
  extends Model<NotificationPreferenceAttributes, NotificationPreferenceCreationAttributes>
  implements NotificationPreferenceAttributes
{
  declare id: string;
  declare userId: string;
  declare timezone: string;
  declare mealRemindersEnabled: boolean;
  declare breakfastTime: string;
  declare lunchTime: string;
  declare dinnerTime: string;
  declare monthlyAnalysisEnabled: boolean;
  declare monthlyAnalysisTime: string;
  declare lastBreakfastSentDate: string | null;
  declare lastLunchSentDate: string | null;
  declare lastDinnerSentDate: string | null;
  declare lastMonthlyAnalysisSentMonth: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

NotificationPreferenceModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    timezone: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: DEFAULT_TIMEZONE,
    },
    mealRemindersEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    breakfastTime: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: DEFAULT_BREAKFAST_TIME,
    },
    lunchTime: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: DEFAULT_LUNCH_TIME,
    },
    dinnerTime: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: DEFAULT_DINNER_TIME,
    },
    monthlyAnalysisEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    monthlyAnalysisTime: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: DEFAULT_MONTHLY_ANALYSIS_TIME,
    },
    lastBreakfastSentDate: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    lastLunchSentDate: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    lastDinnerSentDate: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    lastMonthlyAnalysisSentMonth: {
      type: DataTypes.STRING(7),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "notification_preference",
    tableName: "notification_preferences",
  }
);
