import { Budget } from "../../../domain/entities/Budget";
import { Category } from "../../../domain/entities/Category";
import { DeviceToken } from "../../../domain/entities/DeviceToken";
import { NotificationPreference } from "../../../domain/entities/NotificationPreference";
import { Transaction } from "../../../domain/entities/Transaction";
import { User } from "../../../domain/entities/User";
import { Wallet } from "../../../domain/entities/Wallet";
import { CategoryIcon, isCategoryIcon } from "../../../domain/value-objects/CategoryIcon";
import { DevicePlatform } from "../../../domain/value-objects/DevicePlatform";
import { Email } from "../../../domain/value-objects/Email";
import { TransactionType } from "../../../domain/value-objects/TransactionType";
import { WalletType } from "../../../domain/value-objects/WalletType";
import { BudgetModel } from "../models/BudgetModel";
import { CategoryModel } from "../models/CategoryModel";
import { DeviceTokenModel } from "../models/DeviceTokenModel";
import { NotificationPreferenceModel } from "../models/NotificationPreferenceModel";
import { TransactionModel } from "../models/TransactionModel";
import { UserModel } from "../models/UserModel";
import { WalletModel } from "../models/WalletModel";

export function toUserEntity(model: UserModel): User {
  return User.reconstitute({
    id: model.id,
    name: model.name,
    email: Email.reconstitute(model.email),
    passwordHash: model.password,
    token: model.token ?? null,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}

export function toWalletEntity(model: WalletModel): Wallet {
  return Wallet.reconstitute({
    id: model.id,
    name: model.name,
    purpose: model.purpose,
    type: model.type as WalletType,
    balance: Number(model.balance),
    walletNumber: model.walletNumber ?? null,
    userId: model.userId,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}

export function toCategoryEntity(model: CategoryModel): Category {
  const icon: CategoryIcon = isCategoryIcon(model.icon) ? model.icon : "category";
  return Category.reconstitute({
    id: model.id,
    name: model.name,
    description: model.description ?? null,
    userId: model.userId,
    budget: Number(model.budget ?? 0),
    color: model.color || "#3B82F6",
    icon,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}

export function toTransactionEntity(model: TransactionModel): Transaction {
  return Transaction.reconstitute({
    id: model.id,
    merchant: model.merchant,
    description: model.description ?? null,
    amount: Number(model.amount),
    type: model.type as TransactionType,
    isTransfer: Boolean(model.isTransfer),
    transferId: model.transferId ?? null,
    categoryId: model.categoryId,
    userId: model.userId,
    walletId: model.walletId,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
    deletedAt: model.deletedAt ?? null,
  });
}

export function toBudgetEntity(model: BudgetModel): Budget {
  return Budget.reconstitute({
    id: model.id,
    amount: Number(model.amount),
    startDate: String(model.startDate),
    endDate: String(model.endDate),
    userId: model.userId,
    walletId: model.walletId ?? null,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}

export function toDeviceTokenEntity(model: DeviceTokenModel): DeviceToken {
  return DeviceToken.reconstitute({
    id: model.id,
    userId: model.userId,
    token: model.token,
    platform: model.platform as DevicePlatform,
    deviceName: model.deviceName ?? null,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}

export function toNotificationPreferenceEntity(
  model: NotificationPreferenceModel
): NotificationPreference {
  return NotificationPreference.reconstitute({
    id: model.id,
    userId: model.userId,
    timezone: model.timezone,
    mealRemindersEnabled: Boolean(model.mealRemindersEnabled),
    breakfastTime: model.breakfastTime,
    lunchTime: model.lunchTime,
    dinnerTime: model.dinnerTime,
    monthlyAnalysisEnabled: Boolean(model.monthlyAnalysisEnabled),
    monthlyAnalysisTime: model.monthlyAnalysisTime,
    lastBreakfastSentDate: model.lastBreakfastSentDate ?? null,
    lastLunchSentDate: model.lastLunchSentDate ?? null,
    lastDinnerSentDate: model.lastDinnerSentDate ?? null,
    lastMonthlyAnalysisSentMonth: model.lastMonthlyAnalysisSentMonth ?? null,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  });
}
