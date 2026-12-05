import { DataTypes, Model, Optional, UUIDV4 } from "sequelize";
import { CATEGORY_ICON_KEYS, CategoryIcon } from "../../../domain/value-objects/CategoryIcon";
import { sequelize } from "../sequelize";

export interface CategoryAttributes {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  budget: number;
  color: string;
  icon: CategoryIcon;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CategoryCreationAttributes = Optional<
  CategoryAttributes,
  "id" | "description" | "budget" | "color" | "icon" | "createdAt" | "updatedAt"
>;

export class CategoryModel
  extends Model<CategoryAttributes, CategoryCreationAttributes>
  implements CategoryAttributes
{
  declare id: string;
  declare name: string;
  declare description: string | null;
  declare userId: string;
  declare budget: number;
  declare color: string;
  declare icon: CategoryIcon;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CategoryModel.init(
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
    description: {
      type: DataTypes.TEXT,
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
    budget: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: 0,
      get() {
        const value = this.getDataValue("budget") as unknown;
        return value === null || value === undefined ? 0 : parseFloat(String(value));
      },
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "#3B82F6",
    },
    icon: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "category",
      validate: {
        isIn: [[...CATEGORY_ICON_KEYS]],
      },
    },
  },
  {
    sequelize,
    modelName: "category",
    tableName: "categories",
  }
);
