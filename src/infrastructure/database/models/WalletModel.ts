import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import { WalletType } from "../../../domain/value-objects/WalletType";
import { sequelize } from "../sequelize";

export interface WalletAttributes {
  id: string;
  name: string;
  purpose: string;
  type: WalletType;
  balance: number;
  walletNumber: string | null;
  userId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type WalletCreationAttributes = Optional<
  WalletAttributes,
  "id" | "walletNumber" | "createdAt" | "updatedAt"
>;

export class WalletModel
  extends Model<WalletAttributes, WalletCreationAttributes>
  implements WalletAttributes
{
  declare id: string;
  declare name: string;
  declare purpose: string;
  declare type: WalletType;
  declare balance: number;
  declare walletNumber: string | null;
  declare userId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

WalletModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    purpose: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM("card", "e-money", "cash"),
      allowNull: false,
    },
    balance: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      get() {
        const value = this.getDataValue("balance") as unknown;
        return value === null || value === undefined ? 0 : parseFloat(String(value));
      },
    },
    walletNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "wallet",
    tableName: "wallets",
  }
);
