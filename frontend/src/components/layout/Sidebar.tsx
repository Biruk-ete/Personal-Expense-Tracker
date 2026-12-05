import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  ChartNoAxesCombined,
  Settings,
  Wallet,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useUser } from "../../contexts/UserContext";
import { useTheme } from "../../contexts/ThemeContext";

const navigationItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Transactions",
    path: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    name: "Categories",
    path: "/categories",
    icon: Tags,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

function Sidebar() {
  const { user, logout } = useUser();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const isDark = theme === "dark";

  const initials = user?.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 hidden h-screen w-64 flex-col px-5 py-7 text-white transition-colors duration-200 lg:flex ${
          isDark ? "bg-[#101A16]" : "bg-[#17231F]"
        }`}
      >
        <div className="mb-12 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F36B] text-[#17231F]">
            <Wallet size={22} />
          </div>

          <span className="text-xl font-bold tracking-tight">Cashly</span>
        </div>

        <nav className="flex-1 space-y-2">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Menu
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#B8F36B] text-[#17231F]"
                      : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            aria-label="View profile"
            className="mb-5 flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/10"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B8F36B] font-semibold text-[#17231F]">
              {initials || "?"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.name || "User"}
              </p>
              <p className="truncate text-xs text-gray-400">
                {user?.email || ""}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile and tablet bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className={`fixed inset-x-0 bottom-0 z-50 flex border-t px-1 pb-[env(safe-area-inset-bottom)] pt-2 transition-colors duration-200 lg:hidden ${
          isDark ? "border-white/10 bg-[#101A16]" : "border-gray-200 bg-white"
        }`}
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-[10px] font-medium transition-colors ${
                  isActive
                    ? "text-[#80B83D]"
                    : isDark
                      ? "text-gray-400 hover:text-white"
                      : "text-gray-500 hover:text-[#17231F]"
                }`
              }
            >
              <Icon size={21} strokeWidth={2} />
              <span className="truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}

export default Sidebar;
