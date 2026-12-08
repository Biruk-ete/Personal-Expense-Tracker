import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  Download,
  X,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { useTransactions } from "../contexts/TransactionContext";
import { formatCurrency } from "../utils/currency";

type ReportPeriod = "week" | "month" | "sixMonths";
type BreakdownType = "income" | "expense";

interface CategoryReport {
  category: string;
  amount: number;
  color: string;
}

const CATEGORY_COLORS = [
  "#84CC16",
  "#F97316",
  "#3B82F6",
  "#A855F7",
  "#EC4899",
  "#14B8A6",
  "#EAB308",
  "#6366F1",
  "#F43F5E",
  "#64748B",
];

const OTHER_COLOR = "#64748B";

function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function ReportsPage() {
  const { preferences } = useUser();
  const { theme } = useTheme();
  const { transactions, isLoading, error } = useTransactions();

  const isDark = theme === "dark";

  const [period, setPeriod] = useState<ReportPeriod>("sixMonths");
  const [expandedBreakdown, setExpandedBreakdown] =
    useState<BreakdownType | null>(null);

  const now = useMemo(() => new Date(), []);

  const startDate = useMemo(() => {
    const date = new Date(now);

    if (period === "week") {
      const day = date.getDay();
      const difference = day === 0 ? 6 : day - 1;

      date.setDate(date.getDate() - difference);
    } else if (period === "month") {
      date.setDate(1);
    } else {
      date.setMonth(date.getMonth() - 5);
      date.setDate(1);
    }

    date.setHours(0, 0, 0, 0);

    return date;
  }, [period, now]);

  const reportTransactions = useMemo(() => {
    const startKey = getDateKey(startDate);
    const endKey = getDateKey(now);

    return transactions.filter(
      (transaction) =>
        transaction.date >= startKey && transaction.date <= endKey,
    );
  }, [transactions, startDate, now]);

  const totalIncome = reportTransactions.reduce(
    (total, transaction) =>
      transaction.type === "income" ? total + transaction.amount : total,
    0,
  );

  const totalExpenses = reportTransactions.reduce(
    (total, transaction) =>
      transaction.type === "expense" ? total + transaction.amount : total,
    0,
  );

  const savings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  const formatAmount = (value: number) =>
    formatCurrency(value, preferences.currency);

  const reportData = useMemo(() => {
    const buckets = new Map<
      string,
      { label: string; income: number; expenses: number }
    >();

    if (period === "week") {
      for (let index = 0; index < 7; index++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + index);

        const key = getDateKey(date);

        buckets.set(key, {
          label: date.toLocaleDateString("en", {
            weekday: "short",
          }),
          income: 0,
          expenses: 0,
        });
      }
    } else if (period === "month") {
      const daysInMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
      ).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(now.getFullYear(), now.getMonth(), day);
        const key = getDateKey(date);

        buckets.set(key, {
          label: String(day),
          income: 0,
          expenses: 0,
        });
      }
    } else {
      for (let index = 5; index >= 0; index--) {
        const date = new Date(now.getFullYear(), now.getMonth() - index, 1);

        const key = `${date.getFullYear()}-${String(
          date.getMonth() + 1,
        ).padStart(2, "0")}`;

        buckets.set(key, {
          label: date.toLocaleDateString("en", {
            month: "short",
            year: "2-digit",
          }),
          income: 0,
          expenses: 0,
        });
      }
    }

    reportTransactions.forEach((transaction) => {
      const key =
        period === "sixMonths"
          ? transaction.date.slice(0, 7)
          : transaction.date;

      const bucket = buckets.get(key);

      if (!bucket) return;

      if (transaction.type === "income") {
        bucket.income += transaction.amount;
      } else {
        bucket.expenses += transaction.amount;
      }
    });

    return Array.from(buckets.values());
  }, [reportTransactions, period, startDate, now]);

  const createCategoryReports = (type: BreakdownType): CategoryReport[] => {
    const categoryTotals = new Map<string, number>();

    reportTransactions
      .filter((transaction) => transaction.type === type)
      .forEach((transaction) => {
        const category = transaction.category || "Uncategorized";

        categoryTotals.set(
          category,
          (categoryTotals.get(category) ?? 0) + transaction.amount,
        );
      });

    return Array.from(categoryTotals.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        color: "",
      }))
      .sort((a, b) => b.amount - a.amount)
      .map((category, index) => ({
        ...category,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      }));
  };

  const expenseReports = useMemo(
    () => createCategoryReports("expense"),
    [reportTransactions],
  );

  const incomeReports = useMemo(
    () => createCategoryReports("income"),
    [reportTransactions],
  );

  const cardClass = `min-w-0 rounded-xl border p-4 transition-colors sm:p-5 lg:p-6 ${
    isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
  }`;

  const headingClass = isDark ? "text-white" : "text-[#17231F]";
  const axisColor = isDark ? "#9CA3AF" : "#6B7280";
  const gridColor = isDark ? "#37443D" : "#E5E7EB";

  const tooltipStyle = {
    borderRadius: "10px",
    border: `1px solid ${isDark ? "#37443D" : "#E5E7EB"}`,
    backgroundColor: isDark ? "#17231F" : "#FFFFFF",
    color: isDark ? "#F9FAFB" : "#17231F",
  };

  const periodLabel =
    period === "week"
      ? "This Week"
      : period === "month"
        ? "This Month"
        : "Last 6 Months";

  const renderCategoryBreakdown = (
    categories: CategoryReport[],
    total: number,
    type: BreakdownType,
  ) => {
    const isIncome = type === "income";

    const topCategories = categories.slice(0, 5);
    const remainingCategories = categories.slice(5);

    const otherAmount = remainingCategories.reduce(
      (sum, category) => sum + category.amount,
      0,
    );

    const displayedCategories: CategoryReport[] = [
      ...topCategories,
      ...(otherAmount > 0
        ? [
            {
              category: "Other",
              amount: otherAmount,
              color: OTHER_COLOR,
            },
          ]
        : []),
    ];

    return (
      <div className={cardClass}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              className={`text-base font-semibold sm:text-lg ${headingClass}`}
            >
              {isIncome ? "Income Breakdown" : "Expense Breakdown"}
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              {isIncome
                ? "Where your money comes from."
                : "Where your money goes."}
            </p>
          </div>

          <div
            className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${
              isIncome
                ? isDark
                  ? "bg-green-900/30 text-green-400"
                  : "bg-green-50 text-green-600"
                : isDark
                  ? "bg-orange-900/30 text-orange-400"
                  : "bg-orange-50 text-orange-600"
            }`}
          >
            {isIncome ? (
              <ArrowDownLeft size={20} />
            ) : (
              <ArrowUpRight size={20} />
            )}
          </div>
        </div>

        {categories.length === 0 ? (
          <div className="flex h-60 items-center justify-center sm:h-64">
            <p className="text-center text-sm text-gray-500">
              No {type} transactions for this period.
            </p>
          </div>
        ) : (
          <>
            <div className="relative h-60 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={displayedCategories}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    stroke="none"
                    cornerRadius={5}
                  >
                    {displayedCategories.map((category) => (
                      <Cell key={category.category} fill={category.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [formatAmount(Number(value))]}
                    contentStyle={tooltipStyle}
                    labelStyle={{
                      color: isDark ? "#F9FAFB" : "#17231F",
                    }}
                  />

                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{
                      fontSize: "11px",
                      color: axisColor,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
                <span className="text-xs text-gray-500">
                  Total {isIncome ? "Income" : "Expenses"}
                </span>

                <span
                  className={`mt-1 max-w-[120px] truncate text-center text-base font-bold sm:max-w-[150px] sm:text-lg ${headingClass}`}
                >
                  {formatAmount(total)}
                </span>
              </div>
            </div>

            <div
              className={`mt-5 border-t pt-5 ${
                isDark ? "border-gray-700" : "border-gray-100"
              }`}
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className={`text-sm font-semibold ${headingClass}`}>
                  Top Categories
                </h3>

                <span className="text-xs text-gray-500">
                  {categories.length} categories
                </span>
              </div>

              <div className="space-y-4">
                {displayedCategories.map((category) => {
                  const percentage =
                    total > 0 ? (category.amount / total) * 100 : 0;

                  return (
                    <div key={category.category}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: category.color,
                            }}
                          />

                          <span
                            className={`truncate text-xs sm:text-sm ${
                              isDark ? "text-gray-300" : "text-gray-600"
                            }`}
                          >
                            {category.category}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 text-right sm:gap-2">
                          <span
                            className={`text-xs font-semibold sm:text-sm ${headingClass}`}
                          >
                            {formatAmount(category.amount)}
                          </span>

                          <span className="text-[10px] text-gray-500 sm:text-xs">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      <div
                        className={`h-2 overflow-hidden rounded-full ${
                          isDark ? "bg-gray-700" : "bg-gray-100"
                        }`}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {categories.length > 5 && (
                <button
                  type="button"
                  onClick={() => setExpandedBreakdown(type)}
                  className="mt-5 w-full rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-[#65A30D] transition hover:bg-lime-50 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  View all {categories.length} categories
                </button>
              )}
            </div>
          </>
        )}

        <div
          className={`mt-5 flex items-center justify-between gap-2 border-t pt-4 ${
            isDark ? "border-gray-700" : "border-gray-100"
          }`}
        >
          <span className={`text-sm font-semibold ${headingClass}`}>Total</span>

          <span
            className={`break-words text-right text-sm font-bold sm:text-base ${headingClass}`}
          >
            {formatAmount(total)}
          </span>
        </div>
      </div>
    );
  };

  const modalCategories =
    expandedBreakdown === "income" ? incomeReports : expenseReports;

  const modalTotal =
    expandedBreakdown === "income" ? totalIncome : totalExpenses;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as ReportPeriod)}
            className={`min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#84CC16] sm:px-4 ${
              isDark
                ? "border-gray-700 bg-[#24332C] text-white"
                : "border-gray-200 bg-white text-[#17231F]"
            }`}
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="sixMonths">Last 6 Months</option>
          </select>

          <button
            type="button"
            onClick={() => window.print()}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition sm:px-4 ${
              isDark
                ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
                : "bg-[#17231F] text-white hover:bg-[#263A32]"
            }`}
          >
            <Download size={17} />
            Export
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className={`${cardClass} py-12 text-center`}>
          <p className="text-sm text-gray-500">
            Loading your financial reports...
          </p>
        </div>
      ) : error ? (
        <div className={`${cardClass} py-12 text-center`}>
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className={cardClass}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500">Total Income</p>
                <ArrowDownLeft size={20} className="shrink-0 text-green-600" />
              </div>

              <p
                className={`mt-3 break-words text-xl font-bold sm:text-2xl ${headingClass}`}
              >
                {formatAmount(totalIncome)}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500">Total Expenses</p>
                <ArrowUpRight size={20} className="shrink-0 text-orange-500" />
              </div>

              <p
                className={`mt-3 break-words text-xl font-bold sm:text-2xl ${headingClass}`}
              >
                {formatAmount(totalExpenses)}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500">Net Savings</p>
                <Wallet size={20} className="shrink-0 text-blue-600" />
              </div>

              <p
                className={`mt-3 break-words text-xl font-bold sm:text-2xl ${headingClass}`}
              >
                {formatAmount(savings)}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500">Savings Rate</p>
                <TrendingUp size={20} className="shrink-0 text-green-600" />
              </div>

              <p
                className={`mt-3 text-xl font-bold sm:text-2xl ${headingClass}`}
              >
                {savingsRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className={cardClass}>
            <div className="mb-5 sm:mb-6">
              <h2
                className={`text-base font-semibold sm:text-lg ${headingClass}`}
              >
                Income vs Expenses
              </h2>

              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Compare your income and expenses for {periodLabel.toLowerCase()}
                .
              </p>
            </div>

            <div className="h-72 min-w-0 sm:h-80">
              {reportTransactions.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <p className="text-center text-sm text-gray-500">
                    No financial activity for this period.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={reportData}
                    margin={{
                      top: 10,
                      right: 5,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="reportIncomeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#84CC16"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#84CC16"
                          stopOpacity={0.02}
                        />
                      </linearGradient>

                      <linearGradient
                        id="reportExpenseGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#F97316"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#F97316"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={gridColor}
                    />

                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: axisColor, fontSize: 10 }}
                      dy={10}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: axisColor, fontSize: 9 }}
                      tickFormatter={(value) =>
                        `${new Intl.NumberFormat("en-US").format(Number(value))} ETB`
                      }
                      width={75}
                    />

                    <Tooltip
                      formatter={(value) => [formatAmount(Number(value))]}
                      contentStyle={tooltipStyle}
                      labelStyle={{
                        color: isDark ? "#F9FAFB" : "#17231F",
                      }}
                      itemStyle={{
                        color: isDark ? "#D1D5DB" : "#374151",
                      }}
                    />

                    <Legend
                      verticalAlign="top"
                      align="center"
                      iconType="circle"
                      wrapperStyle={{
                        color: isDark ? "#D1D5DB" : "#374151",
                        paddingBottom: "16px",
                        fontSize: "12px",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="income"
                      name="Income"
                      stroke="#84CC16"
                      strokeWidth={3}
                      fill="url(#reportIncomeGradient)"
                      activeDot={{ r: 6, strokeWidth: 2 }}
                    />

                    <Area
                      type="monotone"
                      dataKey="expenses"
                      name="Expenses"
                      stroke="#F97316"
                      strokeWidth={3}
                      fill="url(#reportExpenseGradient)"
                      activeDot={{ r: 6, strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2 sm:gap-6">
            {renderCategoryBreakdown(incomeReports, totalIncome, "income")}

            {renderCategoryBreakdown(expenseReports, totalExpenses, "expense")}
          </div>
        </>
      )}

      {expandedBreakdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setExpandedBreakdown(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
            className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-4 shadow-2xl sm:max-h-[85vh] sm:p-6 ${
              isDark
                ? "border-gray-700 bg-[#17231F]"
                : "border-gray-100 bg-white"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">
              <div className="min-w-0">
                <h2
                  id="category-modal-title"
                  className={`text-lg font-bold sm:text-xl ${headingClass}`}
                >
                  {expandedBreakdown === "income"
                    ? "All Income Categories"
                    : "All Expense Categories"}
                </h2>

                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Complete category breakdown for {periodLabel.toLowerCase()}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setExpandedBreakdown(null)}
                className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close category details"
              >
                <X size={20} />
              </button>
            </div>

            {modalCategories.map((category) => {
              const percentage =
                modalTotal > 0 ? (category.amount / modalTotal) * 100 : 0;

              return (
                <div key={category.category} className="mb-5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor: category.color,
                        }}
                      />

                      <span
                        className={`truncate text-sm font-medium ${headingClass}`}
                      >
                        {category.category}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`break-words text-xs font-semibold sm:text-sm ${headingClass}`}
                      >
                        {formatAmount(category.amount)}
                      </p>

                      <p className="text-xs text-gray-500">
                        {percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div
                    className={`h-2 overflow-hidden rounded-full ${
                      isDark ? "bg-gray-700" : "bg-gray-100"
                    }`}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}

            <div
              className={`mt-5 flex items-center justify-between gap-3 border-t pt-4 ${
                isDark ? "border-gray-700" : "border-gray-100"
              }`}
            >
              <span className={`text-sm font-semibold ${headingClass}`}>
                Total
              </span>

              <span
                className={`break-words text-right text-sm font-bold sm:text-base ${headingClass}`}
              >
                {formatAmount(modalTotal)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportsPage;
