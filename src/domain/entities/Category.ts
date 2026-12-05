import { ValidationError } from "../errors/ValidationError";
import {
  assertCategoryIcon,
  CategoryIcon,
  DEFAULT_CATEGORY_ICON,
} from "../value-objects/CategoryIcon";

export const DEFAULT_CATEGORY_COLOR = "#3B82F6";

export interface CategoryProps {
  id?: string;
  name: string;
  description?: string | null;
  userId: string;
  budget: number;
  color: string;
  icon: CategoryIcon;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Category {
  public readonly id?: string;
  public readonly name: string;
  public readonly description: string | null;
  public readonly userId: string;
  public readonly budget: number;
  public readonly color: string;
  public readonly icon: CategoryIcon;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: CategoryProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description ?? null;
    this.userId = props.userId;
    this.budget = props.budget;
    this.color = props.color;
    this.icon = props.icon;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: {
    id?: string;
    name: string;
    description?: string | null;
    userId: string;
    budget?: number | null;
    color?: string | null;
    icon?: unknown;
  }): Category {
    if (typeof props.name !== "string" || props.name.trim().length === 0) {
      throw new ValidationError("Category name is required.");
    }
    if (typeof props.userId !== "string" || props.userId.trim().length === 0) {
      throw new ValidationError("userId is required.");
    }

    const budget = props.budget === undefined || props.budget === null ? 0 : Number(props.budget);
    if (!Number.isFinite(budget) || budget < 0) {
      throw new ValidationError("Category budget must be zero or greater.");
    }

    const color =
      props.color !== undefined && props.color !== null && props.color.trim().length > 0
        ? props.color.trim()
        : DEFAULT_CATEGORY_COLOR;
    const icon =
      props.icon !== undefined && props.icon !== null && props.icon !== ""
        ? assertCategoryIcon(props.icon)
        : DEFAULT_CATEGORY_ICON;

    return new Category({
      id: props.id,
      name: props.name.trim(),
      description: props.description ?? null,
      userId: props.userId,
      budget,
      color,
      icon,
    });
  }

  static reconstitute(props: CategoryProps): Category {
    return new Category(props);
  }

  withUpdates(updates: {
    name?: string;
    description?: string | null;
    budget?: number | null;
    color?: string | null;
    icon?: unknown;
  }): Category {
    const name = updates.name !== undefined ? updates.name : this.name;
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new ValidationError("Category name is required.");
    }

    const description =
      updates.description !== undefined ? updates.description : this.description;

    const budget =
      updates.budget === undefined
        ? this.budget
        : updates.budget === null
          ? 0
          : Number(updates.budget);
    if (!Number.isFinite(budget) || budget < 0) {
      throw new ValidationError("Category budget must be zero or greater.");
    }

    const color =
      updates.color === undefined
        ? this.color
        : updates.color === null || updates.color.trim().length === 0
          ? DEFAULT_CATEGORY_COLOR
          : updates.color.trim();

    const icon =
      updates.icon === undefined
        ? this.icon
        : updates.icon === null || updates.icon === ""
          ? DEFAULT_CATEGORY_ICON
          : assertCategoryIcon(updates.icon);

    return new Category({
      id: this.id,
      name: name.trim(),
      description,
      userId: this.userId,
      budget,
      color,
      icon,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }
}
