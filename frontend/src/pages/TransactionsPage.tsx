import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Search,
  Plus,
  Trash2,
  Pencil,
  ArrowDownLeft,
  ArrowUpRight,
  X,
  Filter,
  CalendarDays,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  TransactionType,
  Transaction,
  TransactionFilters,
} from "../types/transaction.types";
import type { Category } from "../types/category.types";

import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { useTransactions } from "../contexts/TransactionContext";

import { transactionService } from "../services/transaction.service";
import { categoryService } from "../services/category.service";

import { formatCurrency } from "../utils/currency";
import { getErrorMessage } from "../utils/error";

const PAGE_SIZE = 10;

function TransactionsPage() {
  const { preferences } = useUser();
  const { theme } = useTheme();

  const { addTransaction, updateTransaction, deleteTransaction } =
    useTransactions();

  const isDark = theme === "dark";

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const [formData, setFormData] = useState({
    description: "",
    amount: 0,
    type: "expense" as TransactionType,
    categoryId: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:border-[#84CC16] focus:ring-2 focus:ring-[#84CC16]/10 ${
    isDark
      ? "border-gray-700 bg-[#24332C] text-white placeholder:text-gray-500"
      : "border-gray-200 bg-white text-[#17231F] placeholder:text-gray-400"
  }`;

  const labelClass = `mb-2 block text-sm font-medium ${
    isDark ? "text-gray-300" : "text-gray-700"
  }`;

  const filterSelectClass = `min-w-0 w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:border-[#84CC16] ${
    isDark
      ? "border-gray-700 bg-[#24332C] text-white"
      : "border-gray-200 bg-white text-[#17231F]"
  }`;

  const availableCategories = categories.filter(
    (category) => category.type === formData.type,
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    startDate !== "" ||
    endDate !== "";

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const result = await categoryService.getAll();

        if (isMounted) {
          setCategories(result);

          setFormData((previous) => {
            if (previous.categoryId) {
              return previous;
            }

            const firstCategory = result.find(
              (category) => category.type === previous.type,
            );

            return {
              ...previous,
              categoryId: firstCategory?.id ?? "",
            };
          });
        }
      } catch (error) {
        if (isMounted) {
          setCategoryError(
            getErrorMessage(error, "Failed to load categories."),
          );
        }
      } finally {
        if (isMounted) {
          setIsCategoriesLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, categoryFilter, startDate, endDate]);

  const loadTransactions = useCallback(async () => {
    const filters: TransactionFilters = {
      search: search.trim() || undefined,
      type: typeFilter === "all" ? undefined : (typeFilter as TransactionType),
      category: categoryFilter === "all" ? undefined : categoryFilter,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      page,
      limit: PAGE_SIZE,
    };

    setIsLoading(true);
    setFilterError("");

    try {
      const result = await transactionService.getAll(filters);

      setTransactions(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);

      if (result.totalPages > 0 && page > result.totalPages) {
        setPage(result.totalPages);
      }
    } catch (error) {
      setFilterError(
        getErrorMessage(
          error,
          "Failed to load transactions. Please try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, typeFilter, categoryFilter, startDate, endDate, page]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadTransactions();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [loadTransactions]);

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setStartDate("");
    setEndDate("");
    setDeleteError("");
  };

  const handleSaveTransaction = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, formData);
      } else {
        await addTransaction(formData);
      }

      await loadTransactions();

      setFormData({
        description: "",
        amount: 0,
        type: "expense",
        categoryId:
          categories.find((category) => category.type === "expense")?.id ?? "",
        date: new Date().toISOString().slice(0, 10),
      });

      setEditingTransaction(null);
      setIsModalOpen(false);
    } catch (error) {
      setError(
        getErrorMessage(error, "Failed to save transaction. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (transaction: Transaction) => {
    setEditingTransaction(transaction);

    setFormData({
      description: transaction.description,
      amount: transaction.amount,
      type: transaction.type,
      categoryId: transaction.categoryRecord?.id ?? "",
      date: transaction.date.slice(0, 10),
    });

    setError("");
    setDeleteError("");
    setIsModalOpen(true);
  };

  const handleDeleteTransaction = async (id: string) => {
    setDeletingId(id);
    setDeleteError("");

    try {
      await deleteTransaction(id);
      await loadTransactions();
    } catch (error) {
      setDeleteError(
        getErrorMessage(
          error,
          "Failed to delete transaction. Please try again.",
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      description: "",
      amount: 0,
      type: "expense",
      categoryId:
        categories.find((category) => category.type === "expense")?.id ?? "",
      date: new Date().toISOString().slice(0, 10),
    });

    setEditingTransaction(null);
    setIsModalOpen(false);
    setError("");
  };

  const formatAmount = (amount: number) =>
    formatCurrency(amount, preferences.currency);

  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
            isDark
              ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
              : "bg-[#17231F] text-white hover:bg-[#294137]"
          }`}
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {categoryError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
        >
          {categoryError}
        </div>
      )}

      {filterError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
        >
          {filterError}
        </div>
      )}

      {deleteError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
        >
          {deleteError}
        </div>
      )}

      <div
        className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${
          isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
        }`}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`rounded-lg p-2 ${
                isDark
                  ? "bg-[#24332C] text-[#B8F36B]"
                  : "bg-[#F0F9E8] text-[#527D24]"
              }`}
            >
              <Filter size={17} />
            </div>

            <div>
              <h3
                className={`text-sm font-bold ${
                  isDark ? "text-white" : "text-[#17231F]"
                }`}
              >
                Filter Transactions
              </h3>
              <p className="text-xs text-gray-500">
                Find exactly what you are looking for.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#84CC16] transition-colors hover:bg-[#84CC16]/10"
            >
              <RotateCcw size={14} />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="sm:col-span-2 xl:col-span-2">
            <label
              className={`mb-2 block text-xs font-semibold ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Search
            </label>

            <div
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors focus-within:border-[#84CC16] ${
                isDark
                  ? "border-gray-700 bg-[#24332C]"
                  : "border-gray-200 bg-white"
              }`}
            >
              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by description..."
                className={`w-full bg-transparent text-sm outline-none placeholder:text-gray-400 ${
                  isDark ? "text-white" : "text-[#17231F]"
                }`}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              className={`mb-2 block text-xs font-semibold ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Transaction Type
            </label>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          <div>
            <label
              className={`mb-2 block text-xs font-semibold ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Category
            </label>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={`mt-5 rounded-xl border p-4 ${
            isDark
              ? "border-gray-800 bg-[#101A16]/70"
              : "border-gray-100 bg-gray-50/80"
          }`}
        >
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays
              size={17}
              className={isDark ? "text-[#B8F36B]" : "text-[#527D24]"}
            />

            <div>
              <h4
                className={`text-sm font-semibold ${
                  isDark ? "text-white" : "text-[#17231F]"
                }`}
              >
                Date Range
              </h4>
              <p className="text-xs text-gray-500">
                Filter transactions within a specific period.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                className={`mb-2 block text-xs font-medium ${
                  isDark ? "text-gray-400" : "text-gray-500"
                }`}
              >
                Start Date
              </label>

              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className={filterSelectClass}
              />
            </div>

            <div>
              <label
                className={`mb-2 block text-xs font-medium ${
                  isDark ? "text-gray-400" : "text-gray-500"
                }`}
              >
                End Date
              </label>

              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className={filterSelectClass}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border shadow-sm ${
          isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b p-6 ${
            isDark ? "border-gray-800" : "border-gray-100"
          }`}
        >
          <div>
            <h3
              className={`text-lg font-bold ${
                isDark ? "text-white" : "text-[#17231F]"
              }`}
            >
              All Transactions
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {isLoading
                ? "Loading transactions..."
                : `${total} transactions found`}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead
              className={`text-xs uppercase tracking-wider text-gray-500 ${
                isDark ? "bg-[#101A16]" : "bg-gray-50"
              }`}
            >
              <tr>
                <th className="px-6 py-4 font-semibold">Transaction</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 text-right font-semibold">Amount</th>
                <th className="px-6 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody
              className={`divide-y ${
                isDark ? "divide-gray-800" : "divide-gray-100"
              }`}
            >
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    Loading transactions...
                  </td>
                </tr>
              ) : (
                <>
                  {transactions.map((transaction) => {
                    const isIncome = transaction.type === "income";
                    const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                    return (
                      <tr
                        key={transaction.id}
                        className={`transition-colors ${
                          isDark ? "hover:bg-[#24332C]" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`rounded-xl p-2 ${
                                isIncome
                                  ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
                                  : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                              }`}
                            >
                              <Icon size={18} />
                            </div>

                            <span
                              className={`text-sm font-semibold ${
                                isDark ? "text-white" : "text-[#17231F]"
                              }`}
                            >
                              {transaction.description}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                          {transaction.category}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                          {new Date(
                            `${transaction.date}T00:00:00`,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              isIncome
                                ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                                : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                            }`}
                          >
                            {isIncome ? "Income" : "Expense"}
                          </span>
                        </td>

                        <td
                          className={`whitespace-nowrap px-6 py-4 text-right text-sm font-bold ${
                            isIncome ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatAmount(transaction.amount)}
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditClick(transaction)}
                              aria-label={`Edit ${transaction.description}`}
                              className={`rounded-lg p-2 transition-colors ${
                                isDark
                                  ? "text-gray-400 hover:bg-[#B8F36B]/10 hover:text-[#B8F36B]"
                                  : "text-gray-400 hover:bg-lime-50 hover:text-lime-600"
                              }`}
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteTransaction(transaction.id)
                              }
                              disabled={deletingId === transaction.id}
                              aria-label={`Delete ${transaction.description}`}
                              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-500/10"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {transactions.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-gray-500"
                      >
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div
          className={`flex flex-col gap-4 border-t px-6 py-4 sm:flex-row sm:items-center sm:justify-between ${
            isDark ? "border-gray-800" : "border-gray-100"
          }`}
        >
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className={isDark ? "text-white" : "text-[#17231F]"}>
              {firstItem}-{lastItem}
            </span>{" "}
            of{" "}
            <span className={isDark ? "text-white" : "text-[#17231F]"}>
              {total}
            </span>{" "}
            transactions
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              disabled={page === 1 || isLoading}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                isDark
                  ? "border-gray-700 text-gray-300 hover:bg-[#24332C]"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span
              className={`text-sm font-medium ${
                isDark ? "text-white" : "text-[#17231F]"
              }`}
            >
              Page {page} of {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              onClick={() =>
                setPage((previous) => Math.min(totalPages, previous + 1))
              }
              disabled={page >= totalPages || isLoading || totalPages === 0}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                isDark
                  ? "border-gray-700 text-gray-300 hover:bg-[#24332C]"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className={`w-full max-w-lg rounded-2xl p-6 shadow-xl ${
              isDark ? "bg-[#17231F]" : "bg-white"
            }`}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-[#17231F]"
                  }`}
                >
                  {editingTransaction ? "Edit Transaction" : "Add Transaction"}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {editingTransaction
                    ? "Update your transaction details."
                    : "Enter your financial transaction details."}
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                aria-label="Close modal"
                className={`rounded-lg p-2 text-gray-400 transition-colors ${
                  isDark ? "hover:bg-[#24332C]" : "hover:bg-gray-100"
                }`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
                >
                  {error}
                </div>
              )}

              <div>
                <label className={labelClass}>Description</label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    })
                  }
                  placeholder="e.g. Monthly groceries"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Amount (ETB)</label>

                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={formData.amount || ""}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        amount: Number(event.target.value),
                      })
                    }
                    placeholder="0.00"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Type</label>

                  <select
                    value={formData.type}
                    onChange={(event) => {
                      const type = event.target.value as TransactionType;

                      const firstCategory = categories.find(
                        (category) => category.type === type,
                      );

                      setFormData({
                        ...formData,
                        type,
                        categoryId: firstCategory?.id ?? "",
                      });
                    }}
                    className={inputClass}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Category</label>

                  <select
                    required
                    value={formData.categoryId}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        categoryId: event.target.value,
                      })
                    }
                    disabled={
                      isCategoriesLoading || availableCategories.length === 0
                    }
                    className={inputClass}
                  >
                    <option value="">
                      {isCategoriesLoading
                        ? "Loading categories..."
                        : availableCategories.length === 0
                          ? "No categories available"
                          : "Select a category"}
                    </option>

                    {availableCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Date</label>

                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        date: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isSubmitting}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
                    isDark
                      ? "border-gray-700 text-gray-300 hover:bg-[#24332C]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || isCategoriesLoading}
                  className={`rounded-xl px-5 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isDark
                      ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
                      : "bg-[#17231F] text-white hover:bg-[#294137]"
                  }`}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingTransaction
                      ? "Update Transaction"
                      : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransactionsPage;
