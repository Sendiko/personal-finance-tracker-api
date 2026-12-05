export interface SpendingAnalysisInputDTO {
  userId: string;
  range?: string;
  startDate?: string;
  endDate?: string;
  now?: Date;
}

export interface SpendingCategoryBreakdownDTO {
  id: string;
  name: string;
  color: string;
  icon: string;
  amount: number;
  budget: number;
  percentageOfTotal: number;
  percentageOfBudget: number;
}

export interface MonthlySpendingDTO {
  month: string;
  amount: number;
}

export interface SpendingAnalysisOutputDTO {
  totalSpending: number;
  range: {
    type: string;
    startDate: string;
    endDate: string;
  };
  categories: SpendingCategoryBreakdownDTO[];
  history: {
    momChangePercentage: number;
    months: MonthlySpendingDTO[];
  };
}
