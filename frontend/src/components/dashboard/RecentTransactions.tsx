import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useUser } from "../../contexts/UserContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTransactions } from "../../contexts/TransactionContext";
import { formatCurrency } from "../../utils/currency";

function RecentTransactions() {
  const { preferences } = useUser();
  const { theme } = useTheme();
  const { transactions, isLoading, error } = useTransactions();
  const navigate = useNavigate();

  const isDark = theme === "dark";

  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const dateDifference =
        new Date(b.date).getTime() - new Date(a.date).getTime();

      if (dateDifference !== 0) return dateDifference;

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 5);

  return (
    <div
      className={`overflow-hidden rounded-2xl border shadow-sm transition-colors duration-200 ${
        isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
      }`}
    >
      <div
        className={`flex items-center justify-between gap-3 border-b p-4 sm:p-6 ${
          isDark ? "border-gray-800" : "border-gray-100"
        }`}
      >
        <div className="min-w-0">
          <h3
            className={`text-base font-bold sm:text-lg ${
              isDark ? "text-white" : "text-[#17231F]"
            }`}
          >
            Recent Transactions
          </h3>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Your latest financial activities
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/transactions")}
          className="shrink-0 text-xs font-semibold text-[#84CC16] transition-colors hover:text-[#B8F36B] sm:text-sm"
        >
          View all
        </button>
      </div>

      {error && (
        <p className="px-4 py-4 text-sm text-red-500 sm:px-6" role="alert">
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead
            className={`text-xs uppercase tracking-wider text-gray-500 ${
              isDark ? "bg-[#101A16]" : "bg-gray-50"
            }`}
          >
            <tr>
              <th className="px-4 py-3 font-semibold sm:px-6 sm:py-4">
                Transaction
              </th>
              <th className="px-4 py-3 font-semibold sm:px-6 sm:py-4">
                Category
              </th>
              <th className="px-4 py-3 font-semibold sm:px-6 sm:py-4">Date</th>
              <th className="px-4 py-3 font-semibold sm:px-6 sm:py-4">Type</th>
              <th className="px-4 py-3 text-right font-semibold sm:px-6 sm:py-4">
                Amount
              </th>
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
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-gray-500 sm:px-6"
                >
                  Loading transactions...
                </td>
              </tr>
            ) : recentTransactions.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-gray-500 sm:px-6"
                >
                  No transactions found.
                </td>
              </tr>
            ) : (
              recentTransactions.map((transaction) => {
                const isIncome = transaction.type === "income";
                const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                return (
                  <tr
                    key={transaction.id}
                    className={`transition-colors ${
                      isDark ? "hover:bg-[#24332C]" : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3 sm:px-6 sm:py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`shrink-0 rounded-xl p-2 ${
                            isIncome
                              ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
                              : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                          }`}
                        >
                          <Icon size={18} />
                        </div>

                        <span
                          className={`max-w-[160px] truncate text-sm font-semibold ${
                            isDark ? "text-white" : "text-[#17231F]"
                          }`}
                        >
                          {transaction.description}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500 sm:px-6 sm:py-4">
                      {transaction.category}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500 sm:px-6 sm:py-4">
                      {new Date(
                        `${transaction.date}T00:00:00`,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 sm:px-6 sm:py-4">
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
                      className={`whitespace-nowrap px-4 py-3 text-right text-sm font-bold sm:px-6 sm:py-4 ${
                        isIncome ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(transaction.amount, preferences.currency)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentTransactions;
