import { Budget, BudgetSummary } from "../../../domain/entities/Budget";
import {
  addDays,
  getTodayDateOnly,
  toUtcStartOfDay,
} from "../../../domain/value-objects/DateRange";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";

export async function computeBudgetSummary(
  budget: Budget,
  transactionRepository: ITransactionRepository,
  today: string = getTodayDateOnly()
): Promise<BudgetSummary> {
  const todayInBudget = budget.isActiveOn(today);
  const summaryEnd = todayInBudget ? today : today < budget.startDate ? null : budget.endDate;

  const spent = summaryEnd
    ? await transactionRepository.sumExpensesInPeriod({
        userId: budget.userId,
        start: toUtcStartOfDay(budget.startDate),
        endExclusive: toUtcStartOfDay(addDays(summaryEnd, 1)),
        walletId: budget.walletId,
      })
    : 0;

  const spentToday = todayInBudget
    ? await transactionRepository.sumExpensesInPeriod({
        userId: budget.userId,
        start: toUtcStartOfDay(today),
        endExclusive: toUtcStartOfDay(addDays(today, 1)),
        walletId: budget.walletId,
      })
    : 0;

  return budget.calculateSummary(spent, spentToday, today);
}
