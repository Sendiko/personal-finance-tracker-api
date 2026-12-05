import { ValidationError } from "../errors/ValidationError";
import {
  getInclusiveDaysBetween,
  getTodayDateOnly,
  isValidIsoDateOnly,
} from "../value-objects/DateRange";

export interface BudgetSummary {
  totalAmount: number;
  spent: number;
  remainingAmount: number;
  remainingDays: number;
  todayBudget: number;
  spentToday: number;
  remainingToday: number;
  dailyPercentageUsed: number;
  totalPercentageUsed: number;
  isActive: boolean;
}

export interface BudgetProps {
  id?: string;
  amount: number;
  startDate: string;
  endDate: string;
  userId: string;
  walletId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Budget {
  public readonly id?: string;
  public readonly amount: number;
  public readonly startDate: string;
  public readonly endDate: string;
  public readonly userId: string;
  public readonly walletId: string | null;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: BudgetProps) {
    this.id = props.id;
    this.amount = props.amount;
    this.startDate = props.startDate;
    this.endDate = props.endDate;
    this.userId = props.userId;
    this.walletId = props.walletId ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: {
    id?: string;
    amount: number;
    startDate: string;
    endDate: string;
    userId: string;
    walletId?: string | null;
  }): Budget {
    const numericAmount = Number(props.amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !isValidIsoDateOnly(props.startDate) ||
      !isValidIsoDateOnly(props.endDate) ||
      props.startDate > props.endDate
    ) {
      throw new ValidationError(
        "Amount must be greater than zero and dates must be valid with startDate before endDate."
      );
    }
    if (!props.userId) {
      throw new ValidationError("userId is required.");
    }

    return new Budget({
      id: props.id,
      amount: numericAmount,
      startDate: props.startDate,
      endDate: props.endDate,
      userId: props.userId,
      walletId: props.walletId ?? null,
    });
  }

  static reconstitute(props: BudgetProps): Budget {
    return new Budget(props);
  }

  withUpdates(updates: {
    amount?: number;
    startDate?: string;
    endDate?: string;
    walletId?: string | null;
  }): Budget {
    const amount = updates.amount === undefined ? this.amount : Number(updates.amount);
    const startDate = updates.startDate || this.startDate;
    const endDate = updates.endDate || this.endDate;
    const walletId = updates.walletId === undefined ? this.walletId : updates.walletId;

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isValidIsoDateOnly(startDate) ||
      !isValidIsoDateOnly(endDate) ||
      startDate > endDate
    ) {
      throw new ValidationError("Invalid budget amount or dates.");
    }

    return new Budget({
      id: this.id,
      amount,
      startDate,
      endDate,
      userId: this.userId,
      walletId: walletId ?? null,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  isActiveOn(today: string = getTodayDateOnly()): boolean {
    return today >= this.startDate && today <= this.endDate;
  }

  calculateSummary(
    spent: number,
    spentToday: number,
    today: string = getTodayDateOnly()
  ): BudgetSummary {
    const todayInBudget = this.isActiveOn(today);
    const remainingAmount = Math.max(this.amount - spent, 0);
    const remainingDays = todayInBudget ? getInclusiveDaysBetween(today, this.endDate) : 0;
    const dailyBudget = remainingDays > 0 ? remainingAmount / remainingDays : 0;
    const dailyPercentageUsed =
      dailyBudget > 0 ? Math.min(Math.round((spentToday / dailyBudget) * 100), 100) : 0;
    const totalPercentageUsed =
      this.amount > 0 ? Math.min(Math.round((spent / this.amount) * 100), 100) : 0;

    return {
      totalAmount: this.amount,
      spent,
      remainingAmount,
      remainingDays,
      todayBudget: todayInBudget ? dailyBudget : 0,
      spentToday,
      remainingToday: todayInBudget ? Math.max(dailyBudget - spentToday, 0) : 0,
      dailyPercentageUsed,
      totalPercentageUsed,
      isActive: todayInBudget,
    };
  }
}
