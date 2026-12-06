import { describe, expect, it } from "bun:test";
import { Budget } from "../../src/domain/entities/Budget";
import { Category } from "../../src/domain/entities/Category";
import { Transaction } from "../../src/domain/entities/Transaction";
import { Wallet } from "../../src/domain/entities/Wallet";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { assertCategoryIcon } from "../../src/domain/value-objects/CategoryIcon";
import {
  addDays,
  getInclusiveDaysBetween,
  isValidIsoDateOnly,
  parseOptionalDate,
} from "../../src/domain/value-objects/DateRange";
import { Email } from "../../src/domain/value-objects/Email";
import { assertTransactionType } from "../../src/domain/value-objects/TransactionType";
import { assertWalletType } from "../../src/domain/value-objects/WalletType";

describe("Domain Value Objects & Entities", () => {
  it("validates Email value object", () => {
    const email = Email.create("  user@example.com ");
    expect(email.toString()).toBe("user@example.com");
    expect(() => Email.create("")).toThrow(ValidationError);
    expect(() => Email.create("invalid-email")).toThrow(ValidationError);
  });

  it("validates WalletType, TransactionType, and CategoryIcon", () => {
    expect(assertWalletType("card")).toBe("card");
    expect(assertWalletType("e-money")).toBe("e-money");
    expect(assertWalletType("cash")).toBe("cash");
    expect(() => assertWalletType("crypto")).toThrow(ValidationError);

    expect(assertTransactionType("income")).toBe("income");
    expect(assertTransactionType("expense")).toBe("expense");
    expect(() => assertTransactionType("refund")).toThrow(ValidationError);

    expect(assertCategoryIcon("restaurant")).toBe("restaurant");
    expect(() => assertCategoryIcon("invalid_icon")).toThrow(ValidationError);
  });

  it("validates DateRange helpers", () => {
    expect(isValidIsoDateOnly("2026-11-30")).toBe(true);
    expect(isValidIsoDateOnly("2026-02-30")).toBe(false);
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(getInclusiveDaysBetween("2026-11-01", "2026-11-05")).toBe(5);
    expect(parseOptionalDate(undefined)).toBeUndefined();
    expect(parseOptionalDate("2026-09-27T12:30:00.000Z")).toBeInstanceOf(Date);
    expect(() => parseOptionalDate("not-a-date")).toThrow(ValidationError);
  });

  it("handles Wallet credit, debit, applyTransaction, and revertTransaction without float drift", () => {
    const wallet = Wallet.create({
      id: "w-1",
      name: "Cash",
      purpose: "Daily",
      type: "cash",
      balance: 100.1,
      userId: "u-1",
    });

    const afterExpense = wallet.applyTransaction("expense", 0.2);
    expect(afterExpense.balance).toBe(99.9);

    const revertedExpense = afterExpense.revertTransaction("expense", 0.2);
    expect(revertedExpense.balance).toBe(100.1);

    const afterIncome = wallet.applyTransaction("income", 50);
    expect(afterIncome.balance).toBe(150.1);

    const revertedIncome = afterIncome.revertTransaction("income", 50);
    expect(revertedIncome.balance).toBe(100.1);
  });

  it("defaults Category fields and validates icon", () => {
    const cat = Category.create({
      name: "Food",
      userId: "u-1",
      description: "Meals",
    });
    expect(cat.budget).toBe(0);
    expect(cat.color).toBe("#3B82F6");
    expect(cat.icon).toBe("category");
    expect(cat.description).toBe("Meals");
  });

  it("calculates BudgetSummary accurately for active, future, and past budgets", () => {
    const budget = Budget.create({
      id: "b-1",
      amount: 1000,
      startDate: "2026-11-01",
      endDate: "2026-11-10",
      userId: "u-1",
    });

    const active = budget.calculateSummary(200, 50, "2026-11-03");
    expect(active.isActive).toBe(true);
    expect(active.remainingAmount).toBe(800);
    expect(active.remainingDays).toBe(8);
    expect(active.todayBudget).toBe(100);
    expect(active.remainingToday).toBe(50);
    expect(active.dailyPercentageUsed).toBe(50);
    expect(active.totalPercentageUsed).toBe(20);

    const future = budget.calculateSummary(0, 0, "2026-10-31");
    expect(future.isActive).toBe(false);
    expect(future.todayBudget).toBe(0);
    expect(future.remainingDays).toBe(0);

    const exhausted = budget.calculateSummary(1200, 300, "2026-11-05");
    expect(exhausted.remainingAmount).toBe(0);
    expect(exhausted.totalPercentageUsed).toBe(100);
    expect(exhausted.remainingToday).toBe(0);
  });

  it("validates Transaction merchant and optional description on create and update", () => {
    expect(() =>
      Transaction.create({
        merchant: "   ",
        amount: 50,
        type: "expense",
        categoryId: "cat-1",
        userId: "u-1",
        walletId: "w-1",
      })
    ).toThrow(ValidationError);

    const tx = Transaction.create({
      merchant: "  Starbucks  ",
      amount: 5.5,
      type: "expense",
      categoryId: "cat-1",
      userId: "u-1",
      walletId: "w-1",
    });
    expect(tx.merchant).toBe("Starbucks");
    expect(tx.description).toBeNull();

    const updated = tx.withUpdates({
      merchant: "Blue Bottle",
      description: "Iced latte",
    });
    expect(updated.merchant).toBe("Blue Bottle");
    expect(updated.description).toBe("Iced latte");
  });
});
