import { Outlet } from "react-router-dom";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import { useTheme } from "../contexts/ThemeContext";

function DashboardLayout() {
  const { theme } = useTheme();

  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? "bg-[#111916]" : "bg-[#F8FAF9]"
      }`}
    >
      <Sidebar />

      <div className="min-h-screen pb-20 lg:ml-64 lg:pb-0">
        <Header />

        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
