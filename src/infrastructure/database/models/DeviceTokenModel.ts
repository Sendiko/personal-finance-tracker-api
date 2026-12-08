import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import { sequelize } from "../sequelize";

export interface DeviceTokenAttributes {
  id: string;
  userId: string;
  token: string;
  platform: string;
  deviceName: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type DeviceTokenCreationAttributes = Optional<
  DeviceTokenAttributes,
  "id" | "deviceName" | "createdAt" | "updatedAt"
>;

export class DeviceTokenModel
  extends Model<DeviceTokenAttributes, DeviceTokenCreationAttributes>
  implements DeviceTokenAttributes
{
  declare id: string;
  declare userId: string;
  declare token: string;
  declare platform: string;
  declare deviceName: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

DeviceTokenModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    token: {
      type: DataTypes.STRING(512),
      allowNull: false,
      unique: true,
    },
    platform: {
      type: DataTypes.ENUM("android", "ios", "web"),
      allowNull: false,
    },
    deviceName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "device_token",
    tableName: "device_tokens",
  }
);
