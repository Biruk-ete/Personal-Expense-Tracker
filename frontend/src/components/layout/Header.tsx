import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../../contexts/UserContext";
import { useTheme } from "../../contexts/ThemeContext";

const pageDetails: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Dashboard",
    description: "Your financial overview at a glance.",
  },
  "/transactions": {
    title: "Transactions",
    description: "Manage and track your financial activity.",
  },
  "/categories": {
    title: "Categories",
    description: "Organize your income and expenses.",
  },
  "/reports": {
    title: "Financial Reports",
    description: "Understand your financial performance.",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account preferences.",
  },
  "/profile": {
    title: "My Profile",
    description: "View and manage your personal information.",
  },
};

function Header() {
  const { user } = useUser();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isDark = theme === "dark";

  const currentPage = pageDetails[location.pathname] || {
    title: "Cashly",
    description: "Manage your finances with confidence.",
  };

  const initials = user?.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header
      className={`flex min-h-20 items-center justify-between gap-3 border-b px-4 py-4 transition-colors duration-200 sm:px-6 lg:px-8 ${
        isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
          <span className={isDark ? "text-gray-500" : "text-gray-400"}>
            Cashly
          </span>
          <span className={isDark ? "text-gray-600" : "text-gray-300"}>/</span>
          <span className={isDark ? "text-[#B8F36B]" : "text-[#648A3D]"}>
            {currentPage.title}
          </span>
        </div>

        <h1
          className={`truncate text-lg font-bold tracking-tight sm:text-xl ${
            isDark ? "text-white" : "text-[#17231F]"
          }`}
        >
          {currentPage.title}
        </h1>

        <p className="mt-1 hidden text-xs text-gray-500 sm:block">
          {currentPage.description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => navigate("/profile")}
        aria-label="View profile"
        title="My Profile"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-md ${
          isDark ? "bg-[#B8F36B] text-[#17231F]" : "bg-[#17231F] text-white"
        }`}
      >
        {initials || "?"}
      </button>
    </header>
  );
}

export default Header;
