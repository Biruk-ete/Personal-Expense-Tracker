import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { useUser } from "../../contexts/UserContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTransactions } from "../../contexts/TransactionContext";
import { formatCurrency } from "../../utils/currency";

function IncomeExpenseChart() {
  const { preferences } = useUser();
  const { theme } = useTheme();
  const { transactions, isLoading, error } = useTransactions();

  const isDark = theme === "dark";

  const monthlyData = (() => {
    const today = new Date();

    const months = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - 6 + index,
        1,
      );

      const year = date.getFullYear();
      const month = date.getMonth();

      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}`,
        month: date.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        }),
        income: 0,
        expenses: 0,
      };
    });

    transactions.forEach((transaction) => {
      const monthKey = transaction.date.slice(0, 7);
      const monthlyEntry = months.find((item) => item.key === monthKey);

      if (!monthlyEntry) return;

      if (transaction.type === "income") {
        monthlyEntry.income += transaction.amount;
      } else {
        monthlyEntry.expenses += transaction.amount;
      }
    });

    return months;
  })();

  const hasTransactions = monthlyData.some(
    (month) => month.income > 0 || month.expenses > 0,
  );

  const formatAmount = (value: number) =>
    formatCurrency(value, preferences.currency);

  const formatAxisAmount = (value: number) =>
    `${new Intl.NumberFormat("en-US").format(value)} ETB`;

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition-colors duration-200 sm:p-6 ${
        isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
      }`}
    >
      <div className="mb-5 sm:mb-6">
        <h3
          className={`text-base font-bold sm:text-lg ${
            isDark ? "text-white" : "text-[#17231F]"
          }`}
        >
          Income vs Expenses
        </h3>

        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
          Your monthly financial activity (last 6 months)
        </p>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      <div className="h-72 w-full min-w-0 sm:h-80">
        {isLoading ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-500">
            Loading chart data...
          </div>
        ) : !hasTransactions ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <p
              className={`font-medium ${
                isDark ? "text-gray-300" : "text-gray-500"
              }`}
            >
              No financial activity yet
            </p>

            <p className="mt-2 text-sm text-gray-400">
              Add your first transaction to see your income and expenses here.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlyData}
              margin={{
                top: 5,
                right: 5,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="dashboardIncomeGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#84CC16" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#84CC16" stopOpacity={0.02} />
                </linearGradient>

                <linearGradient
                  id="dashboardExpenseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#F97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? "#37443D" : "#E5E7EB"}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                dy={8}
                tickMargin={6}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                tickFormatter={formatAxisAmount}
                width={75}
                tickMargin={4}
              />

              <Tooltip
                formatter={(value) => [formatAmount(Number(value))]}
                contentStyle={{
                  backgroundColor: isDark ? "#24332C" : "#FFFFFF",
                  borderRadius: "12px",
                  border: `1px solid ${isDark ? "#37443D" : "#E5E7EB"}`,
                  color: isDark ? "#F9FAFB" : "#17231F",
                  fontSize: "12px",
                }}
                labelStyle={{
                  color: isDark ? "#F9FAFB" : "#17231F",
                }}
                itemStyle={{
                  color: isDark ? "#E5E7EB" : "#374151",
                }}
              />

              <Legend
                verticalAlign="top"
                align="center"
                iconType="circle"
                wrapperStyle={{
                  paddingBottom: "12px",
                  fontSize: "12px",
                  color: isDark ? "#D1D5DB" : "#4B5563",
                }}
              />

              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#84CC16"
                strokeWidth={3}
                fill="url(#dashboardIncomeGradient)"
                activeDot={{ r: 5, strokeWidth: 2 }}
              />

              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#F97316"
                strokeWidth={3}
                fill="url(#dashboardExpenseGradient)"
                activeDot={{ r: 5, strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default IncomeExpenseChart;
