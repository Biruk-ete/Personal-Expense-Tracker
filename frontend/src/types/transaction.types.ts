export type TransactionType = "income" | "expense";

export interface TransactionCategory {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  categoryRecord: TransactionCategory | null;
  date: string;
  createdAt: string;
}

export interface CreateTransactionInput {
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
}

export interface TransactionFilters {
  search?: string;
  type?: TransactionType;
  category?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTransactions {
  data: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
