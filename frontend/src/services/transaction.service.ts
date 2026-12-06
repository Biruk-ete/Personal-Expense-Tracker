import api from "./api";
import type {
  Transaction,
  CreateTransactionInput,
  TransactionFilters,
  PaginatedTransactions,
} from "../types/transaction.types";

export const transactionService = {
  async getAll(filters?: TransactionFilters): Promise<PaginatedTransactions> {
    const response = await api.get<PaginatedTransactions>("/transactions", {
      params: filters,
    });

    return response.data;
  },

  async create(data: CreateTransactionInput): Promise<Transaction> {
    const response = await api.post<Transaction>("/transactions", data);
    return response.data;
  },

  async update(
    id: string,
    data: Partial<CreateTransactionInput>,
  ): Promise<Transaction> {
    const response = await api.patch<Transaction>(`/transactions/${id}`, data);

    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },
};
