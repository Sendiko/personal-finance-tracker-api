import { Sequelize } from "sequelize";
import {
  BudgetModel,
  CategoryModel,
  defineAssociations,
  DeviceTokenModel,
  NotificationPreferenceModel,
  TransactionModel,
  UserModel,
  WalletModel,
} from "./models";
import { sequelize } from "./sequelize";

export async function migrateTransactionsTable(db: Sequelize = sequelize): Promise<void> {
  const queryInterface = db.getQueryInterface();
  let columns: Record<string, unknown>;

  try {
    columns = await queryInterface.describeTable("transactions");
  } catch {
    // Table does not exist yet; sync will create it with the latest schema.
    return;
  }

  if (columns.name && !columns.merchant) {
    await queryInterface.renameColumn("transactions", "name", "merchant");
  } else if (columns.name && columns.merchant) {
    await db.query(
      `UPDATE transactions SET merchant = name WHERE merchant IS NULL OR merchant = ''`
    );
    await queryInterface.removeColumn("transactions", "name");
  }
}

export async function syncDatabase(options: { alter?: boolean } = { alter: true }): Promise<void> {
  defineAssociations();

  await UserModel.sync(options);
  console.log("User Table created successfully.");

  await WalletModel.sync(options);
  console.log("Wallet Table created successfully.");

  await CategoryModel.sync(options);
  console.log("Category Table created successfully.");

  await migrateTransactionsTable();
  await TransactionModel.sync(options);
  console.log("Transaction Table created successfully.");

  await BudgetModel.sync(options);
  console.log("Budget Table created successfully.");

  await DeviceTokenModel.sync(options);
  console.log("DeviceToken Table created successfully.");

  await NotificationPreferenceModel.sync(options);
  console.log("NotificationPreference Table created successfully.");
}
