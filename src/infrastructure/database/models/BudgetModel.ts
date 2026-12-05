import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import { sequelize } from "../sequelize";

export interface BudgetAttributes {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  userId: string;
  walletId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type BudgetCreationAttributes = Optional<
  BudgetAttributes,
  "id" | "walletId" | "createdAt" | "updatedAt"
>;

export class BudgetModel
  extends Model<BudgetAttributes, BudgetCreationAttributes>
  implements BudgetAttributes
{
  declare id: string;
  declare amount: number;
  declare startDate: string;
  declare endDate: string;
  declare userId: string;
  declare walletId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

BudgetModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      get() {
        const value = this.getDataValue("amount") as unknown;
        return value === null || value === undefined ? 0 : parseFloat(String(value));
      },
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    walletId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "wallets",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "budget",
    tableName: "budgets",
  }
);
