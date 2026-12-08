export interface MonthlyReport {
  month: string;
  income: number;
  expenses: number;
}

export interface CategoryReport {
  category: string;
  amount: number;
  color: string;
}

export type ReportPeriod = "week" | "month" | "year";
