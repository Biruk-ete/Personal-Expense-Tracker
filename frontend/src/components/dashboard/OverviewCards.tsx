import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";

import { useUser } from "../../contexts/UserContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTransactions } from "../../contexts/TransactionContext";
import { formatCurrency } from "../../utils/currency";

function OverviewCards() {
  const { preferences } = useUser();
  const { theme } = useTheme();
  const { transactions, isLoading, error } = useTransactions();

  const isDark = theme === "dark";

  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  const savingsRate = totalIncome > 0 ? (totalBalance / totalIncome) * 100 : 0;

  const overviewData = [
    {
      title: "Total Balance",
      amount: totalBalance,
      icon: Wallet,
      description: "Balance over the last 6 months",
      color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      title: "Total Income",
      amount: totalIncome,
      icon: TrendingUp,
      description: "Income over the last 6 months",
      color:
        "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    },
    {
      title: "Total Expenses",
      amount: totalExpenses,
      icon: TrendingDown,
      description: "Expenses over the last 6 months",
      color: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    },
    {
      title: "Savings Rate",
      amount: savingsRate,
      icon: PiggyBank,
      description: "Savings rate over the last 6 months",
      color:
        "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
      isPercentage: true,
    },
  ];

  return (
    <div className="min-w-0">
      {error && (
        <p className="mb-4 text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {overviewData.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`min-w-0 rounded-2xl border p-4 shadow-sm transition-colors duration-200 hover:shadow-md sm:p-5 lg:p-6 ${
                isDark
                  ? "border-gray-800 bg-[#17231F]"
                  : "border-gray-100 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <div
                  className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${item.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <h2
                className={`mt-4 break-words text-xl font-bold tracking-tight sm:mt-5 sm:text-2xl ${
                  isDark ? "text-white" : "text-[#17231F]"
                }`}
              >
                {isLoading
                  ? "Loading..."
                  : item.isPercentage
                    ? `${item.amount.toFixed(1)}%`
                    : formatCurrency(item.amount, preferences.currency)}
              </h2>

              <p className="mt-2 text-xs text-gray-400">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OverviewCards;
