import { BudgetModel } from "./BudgetModel";
import { CategoryModel } from "./CategoryModel";
import { DeviceTokenModel } from "./DeviceTokenModel";
import { NotificationPreferenceModel } from "./NotificationPreferenceModel";
import { TransactionModel } from "./TransactionModel";
import { UserModel } from "./UserModel";
import { WalletModel } from "./WalletModel";

let associationsDefined = false;

export function defineAssociations(): void {
  if (associationsDefined) {
    return;
  }

  UserModel.hasMany(WalletModel, { foreignKey: "userId" });
  UserModel.hasMany(CategoryModel, { foreignKey: "userId" });
  UserModel.hasMany(BudgetModel, { foreignKey: "userId" });
  UserModel.hasMany(TransactionModel, { foreignKey: "userId" });
  UserModel.hasMany(DeviceTokenModel, { foreignKey: "userId" });
  UserModel.hasOne(NotificationPreferenceModel, { foreignKey: "userId" });

  DeviceTokenModel.belongsTo(UserModel, { foreignKey: "userId" });
  NotificationPreferenceModel.belongsTo(UserModel, { foreignKey: "userId" });

  WalletModel.belongsTo(UserModel, { foreignKey: "userId" });
  WalletModel.hasMany(TransactionModel, { foreignKey: "walletId" });
  WalletModel.hasMany(BudgetModel, { foreignKey: "walletId" });

  CategoryModel.belongsTo(UserModel, { foreignKey: "userId" });
  CategoryModel.hasMany(TransactionModel, { foreignKey: "categoryId" });

  TransactionModel.belongsTo(UserModel, { foreignKey: "userId" });
  TransactionModel.belongsTo(WalletModel, { foreignKey: "walletId" });
  TransactionModel.belongsTo(CategoryModel, { foreignKey: "categoryId" });

  BudgetModel.belongsTo(UserModel, { foreignKey: "userId" });
  BudgetModel.belongsTo(WalletModel, { foreignKey: "walletId" });

  associationsDefined = true;
}

export {
  UserModel,
  WalletModel,
  CategoryModel,
  TransactionModel,
  BudgetModel,
  DeviceTokenModel,
  NotificationPreferenceModel,
};
