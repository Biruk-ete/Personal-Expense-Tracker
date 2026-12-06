import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { useUser } from "./UserContext";
import { transactionService } from "../services/transaction.service";
import type {
  Transaction,
  CreateTransactionInput,
} from "../types/transaction.types";

interface TransactionContextType {
  transactions: Transaction[];
  isLoading: boolean;
  error: string;
  refreshTransactions: () => Promise<void>;
  addTransaction: (data: CreateTransactionInput) => Promise<void>;
  updateTransaction: (
    id: string,
    data: Partial<CreateTransactionInput>,
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(
  undefined,
);

interface TransactionProviderProps {
  children: ReactNode;
}

export function TransactionProvider({ children }: TransactionProviderProps) {
  const { isAuthenticated } = useUser();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const refreshTransactions = useCallback(async () => {
    const currentRequestId = ++requestId.current;

    if (!isAuthenticated) {
      setTransactions([]);
      setError("");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await transactionService.getAll({
        page: 1,
        limit: 100,
      });

      if (currentRequestId === requestId.current) {
        setTransactions(result.data);
      }
    } catch {
      if (currentRequestId === requestId.current) {
        setError("Failed to load transactions. Please try again.");
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setIsLoading(false);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshTransactions();
  }, [refreshTransactions]);

  const addTransaction = async (data: CreateTransactionInput) => {
    await transactionService.create(data);
    await refreshTransactions();
  };

  const updateTransaction = async (
    id: string,
    data: Partial<CreateTransactionInput>,
  ) => {
    await transactionService.update(id, data);
    await refreshTransactions();
  };

  const deleteTransaction = async (id: string) => {
    await transactionService.remove(id);

    setTransactions((previous) =>
      previous.filter((transaction) => transaction.id !== id),
    );

    setError("");
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        isLoading,
        error,
        refreshTransactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTransactions() {
  const context = useContext(TransactionContext);

  if (!context) {
    throw new Error(
      "useTransactions must be used within a TransactionProvider",
    );
  }

  return context;
}
