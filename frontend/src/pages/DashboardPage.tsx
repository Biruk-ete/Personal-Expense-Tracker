import OverviewCards from "../components/dashboard/OverviewCards";
import IncomeExpenseChart from "../components/dashboard/IncomeExpenseChart";
import RecentTransactions from "../components/dashboard/RecentTransactions";

function DashboardPage() {
  return (
    <div className="space-y-8">
      <OverviewCards />

      <IncomeExpenseChart />

      <RecentTransactions />
    </div>
  );
}

export default DashboardPage;
