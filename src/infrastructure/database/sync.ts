import {
  BudgetModel,
  CategoryModel,
  defineAssociations,
  TransactionModel,
  UserModel,
  WalletModel,
} from "./models";

export async function syncDatabase(options: { alter?: boolean } = { alter: true }): Promise<void> {
  defineAssociations();

  await UserModel.sync(options);
  console.log("User Table created successfully.");

  await WalletModel.sync(options);
  console.log("Wallet Table created successfully.");

  await CategoryModel.sync(options);
  console.log("Category Table created successfully.");

  await TransactionModel.sync(options);
  console.log("Transaction Table created successfully.");

  await BudgetModel.sync(options);
  console.log("Budget Table created successfully.");
}
