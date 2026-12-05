import { ValidationError } from "../../../domain/errors/ValidationError";
import {
  MonthlySpendingDTO,
  SpendingAnalysisInputDTO,
  SpendingAnalysisOutputDTO,
  SpendingCategoryBreakdownDTO,
} from "../../dtos/AnalysisDTO";
import { ICategoryRepository } from "../../interfaces/ICategoryRepository";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";

const MONTH_NAMES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

function computeDateRange(
  rangeType: string,
  now: Date,
  startDate?: string,
  endDate?: string
): { startDateObj: Date; endDateObj: Date } {
  if (rangeType === "week") {
    const cursor = new Date(now.getTime());
    const day = cursor.getDay();
    const diff = cursor.getDate() - day + (day === 0 ? -6 : 1);
    const startDateObj = new Date(cursor.setDate(diff));
    startDateObj.setHours(0, 0, 0, 0);

    const endDateObj = new Date(startDateObj);
    endDateObj.setDate(startDateObj.getDate() + 6);
    endDateObj.setHours(23, 59, 59, 999);
    return { startDateObj, endDateObj };
  }

  if (rangeType === "custom" && startDate && endDate) {
    const startDateObj = new Date(startDate);
    startDateObj.setHours(0, 0, 0, 0);
    const endDateObj = new Date(endDate);
    endDateObj.setHours(23, 59, 59, 999);

    if (Number.isNaN(startDateObj.getTime()) || Number.isNaN(endDateObj.getTime())) {
      throw new ValidationError("Invalid custom date range.");
    }
    if (startDateObj.getTime() > endDateObj.getTime()) {
      throw new ValidationError("startDate cannot be after endDate.");
    }
    return { startDateObj, endDateObj };
  }

  const startDateObj = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const endDateObj = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { startDateObj, endDateObj };
}

export class GetSpendingAnalysisUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly categoryRepository: ICategoryRepository
  ) {}

  async execute(input: SpendingAnalysisInputDTO): Promise<SpendingAnalysisOutputDTO> {
    const now = input.now ?? new Date();
    const rangeType = input.range || "month";
    const { startDateObj, endDateObj } = computeDateRange(
      rangeType,
      now,
      input.startDate,
      input.endDate
    );

    const [rangeTransactions, userCategories] = await Promise.all([
      this.transactionRepository.findAllByFilter({
        userId: input.userId,
        startDate: startDateObj,
        endDate: endDateObj,
        types: ["expense"],
        isTransfer: false,
      }),
      this.categoryRepository.findAllPlainByUserId(input.userId),
    ]);

    const categoryMap = new Map<string, SpendingCategoryBreakdownDTO>();
    for (const cat of userCategories) {
      categoryMap.set(cat.id!, {
        id: cat.id!,
        name: cat.name,
        color: cat.color || "#3B82F6",
        icon: cat.icon || "category",
        amount: 0,
        budget: cat.budget,
        percentageOfTotal: 0,
        percentageOfBudget: 0,
      });
    }

    let totalSpending = 0;
    for (const item of rangeTransactions) {
      const amount = item.transaction.amount;
      totalSpending += amount;

      const catId = item.transaction.categoryId;
      const existing = categoryMap.get(catId);
      if (existing) {
        existing.amount += amount;
      } else {
        categoryMap.set(catId, {
          id: catId,
          name: item.category?.name || "Other",
          color: item.category?.color || "#9CA3AF",
          icon: item.category?.icon || "category",
          amount,
          budget: item.category?.budget ?? 0,
          percentageOfTotal: 0,
          percentageOfBudget: 0,
        });
      }
    }

    const categoriesList = Array.from(categoryMap.values());
    for (const item of categoriesList) {
      item.amount = parseFloat(item.amount.toFixed(2));
      if (totalSpending > 0) {
        item.percentageOfTotal = parseFloat(((item.amount / totalSpending) * 100).toFixed(1));
      }
      if (item.budget > 0) {
        item.percentageOfBudget = parseFloat(((item.amount / item.budget) * 100).toFixed(1));
      }
    }

    categoriesList.sort((a, b) => b.amount - a.amount);

    const monthsList: Array<{ name: string; month: number; year: number; amount: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthsList.push({
        name: MONTH_NAMES[d.getMonth()],
        month: d.getMonth(),
        year: d.getFullYear(),
        amount: 0,
      });
    }

    const startOfHistory = new Date(monthsList[0].year, monthsList[0].month, 1, 0, 0, 0, 0);
    const endOfHistory = new Date(monthsList[5].year, monthsList[5].month + 1, 0, 23, 59, 59, 999);

    const historyTransactions = await this.transactionRepository.findAllByFilter({
      userId: input.userId,
      startDate: startOfHistory,
      endDate: endOfHistory,
      types: ["expense"],
      isTransfer: false,
    });

    for (const item of historyTransactions) {
      const txDate = new Date(item.transaction.createdAt);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();
      const monthData = monthsList.find((m) => m.month === txMonth && m.year === txYear);
      if (monthData) {
        monthData.amount += item.transaction.amount;
      }
    }

    const historyMonths: MonthlySpendingDTO[] = monthsList.map((m) => ({
      month: m.name,
      amount: parseFloat(m.amount.toFixed(2)),
    }));

    const currentMonthAmount = monthsList[5].amount;
    const prevMonthAmount = monthsList[4].amount;
    let momChangePercentage = 0;

    if (prevMonthAmount > 0) {
      momChangePercentage = parseFloat(
        (((currentMonthAmount - prevMonthAmount) / prevMonthAmount) * 100).toFixed(1)
      );
    } else if (currentMonthAmount > 0) {
      momChangePercentage = 100.0;
    }

    return {
      totalSpending: parseFloat(totalSpending.toFixed(2)),
      range: {
        type: rangeType,
        startDate: startDateObj.toISOString(),
        endDate: endDateObj.toISOString(),
      },
      categories: categoriesList,
      history: {
        momChangePercentage,
        months: historyMonths,
      },
    };
  }
}
