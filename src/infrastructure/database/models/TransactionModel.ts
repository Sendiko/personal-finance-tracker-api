import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import { TransactionType } from "../../../domain/value-objects/TransactionType";
import { sequelize } from "../sequelize";

export interface TransactionAttributes {
  id: string;
  merchant: string;
  description: string | null;
  amount: number;
  type: TransactionType;
  isTransfer: boolean;
  transferId: string | null;
  categoryId: string;
  userId: string;
  walletId: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export type TransactionCreationAttributes = Optional<
  TransactionAttributes,
  "id" | "description" | "isTransfer" | "transferId" | "createdAt" | "updatedAt" | "deletedAt"
>;

export class TransactionModel
  extends Model<TransactionAttributes, TransactionCreationAttributes>
  implements TransactionAttributes
{
  declare id: string;
  declare merchant: string;
  declare description: string | null;
  declare amount: number;
  declare type: TransactionType;
  declare isTransfer: boolean;
  declare transferId: string | null;
  declare categoryId: string;
  declare userId: string;
  declare walletId: string;
  declare createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt: Date | null;
}

TransactionModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    merchant: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      get() {
        const value = this.getDataValue("amount") as unknown;
        return value === null || value === undefined ? 0 : parseFloat(String(value));
      },
    },
    type: {
      type: DataTypes.ENUM("income", "expense"),
      allowNull: false,
    },
    isTransfer: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    transferId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "categories",
        key: "id",
      },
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
      allowNull: false,
      references: {
        model: "wallets",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "transaction",
    tableName: "transactions",
    paranoid: true,
  }
);
