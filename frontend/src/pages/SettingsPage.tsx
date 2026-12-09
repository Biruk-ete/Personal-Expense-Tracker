import { useState } from "react";
import type { FormEvent } from "react";
import {
  Settings,
  Palette,
  Shield,
  LogOut,
  Save,
  Sun,
  Moon,
} from "lucide-react";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import type { UserPreferences } from "../types/user.types";
import { userService } from "../services/user.service";
import { getErrorMessage } from "../utils/error";

const settingsSections = [
  { label: "Preferences", icon: Settings, id: "preferences" },
  { label: "Appearance", icon: Palette, id: "appearance" },
  { label: "Security", icon: Shield, id: "security" },
  { label: "Account", icon: LogOut, id: "account" },
];

function SettingsPage() {
  const { updateUser, preferences, updatePreferences, logout } = useUser();
  const { theme, setTheme } = useTheme();

  const isDark = theme === "dark";

  const [selectedCurrency, setSelectedCurrency] = useState<
    UserPreferences["currency"]
  >(preferences.currency);

  const [activeSection, setActiveSection] = useState("preferences");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [preferencesError, setPreferencesError] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState(false);

  const [isSavingPreferences, setIsSavingPreferences] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const cardClass = `scroll-mt-6 rounded-xl border p-6 transition-colors ${
    isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
  }`;

  const headingClass = isDark ? "text-white" : "text-[#17231F]";

  const labelClass = `mb-2 block text-sm font-medium ${
    isDark ? "text-gray-300" : "text-gray-700"
  }`;

  const inputClass = `w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition-colors focus:border-[#84CC16] ${
    isDark
      ? "border-gray-700 bg-[#24332C] text-white placeholder:text-gray-500"
      : "border-gray-200 bg-white text-[#17231F]"
  }`;

  const primaryButtonClass = `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
    isDark
      ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
      : "bg-[#17231F] text-white hover:bg-[#263A32]"
  }`;

  const messageClass = (error: boolean) =>
    `flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
      error
        ? isDark
          ? "border-red-900 bg-red-950/40 text-red-400"
          : "border-red-200 bg-red-50 text-red-700"
        : isDark
          ? "border-green-900 bg-green-950/40 text-green-400"
          : "border-green-200 bg-green-50 text-green-700"
    }`;

  function handleNavigation(id: string) {
    setActiveSection(id);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function handlePreferencesSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSavingPreferences(true);
    setPreferencesMessage("");

    try {
      const updatedUser = await userService.updateCurrency(selectedCurrency);

      updateUser(updatedUser);
      updatePreferences({
        currency: updatedUser.currency,
      });

      setPreferencesError(false);
      setPreferencesMessage("Preferences updated successfully.");
    } catch (error) {
      setPreferencesError(true);
      setPreferencesMessage(
        getErrorMessage(error, "Unable to update your preferences."),
      );
    } finally {
      setIsSavingPreferences(false);
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage("");

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError(true);
      setPasswordMessage("New passwords do not match.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError(true);
      setPasswordMessage("Password must contain at least 8 characters.");
      return;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordError(true);
      setPasswordMessage(
        "New password must be different from your current password.",
      );
      return;
    }

    setIsChangingPassword(true);

    try {
      const response = await userService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordError(false);
      setPasswordMessage(response.message);
    } catch (error) {
      setPasswordError(true);
      setPasswordMessage(
        getErrorMessage(error, "Unable to change your password."),
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  const appearanceOptions = [
    {
      value: "light" as const,
      label: "Light Mode",
      description: "Always use light theme",
      icon: Sun,
    },
    {
      value: "dark" as const,
      label: "Dark Mode",
      description: "Always use dark theme",
      icon: Moon,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-2 xl:sticky xl:top-6 xl:self-start">
          {settingsSections.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigation(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === item.id
                  ? isDark
                    ? "bg-[#24332C] text-[#B8F36B]"
                    : "bg-white text-[#17231F] shadow-sm"
                  : isDark
                    ? "text-gray-400 hover:bg-[#17231F] hover:text-white"
                    : "text-gray-600 hover:bg-white hover:text-[#17231F]"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="space-y-6 xl:col-span-2">
          <section id="preferences" className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <Settings size={20} />
              </div>

              <div>
                <h2 className={`font-semibold ${headingClass}`}>Preferences</h2>
                <p className="text-sm text-gray-500">
                  Choose your preferred currency.
                </p>
              </div>
            </div>

            {preferencesMessage && (
              <div className={`${messageClass(preferencesError)} mb-4`}>
                <p>{preferencesMessage}</p>
                <button
                  type="button"
                  onClick={() => setPreferencesMessage("")}
                  className="ml-4 font-medium hover:opacity-70"
                >
                  Dismiss
                </button>
              </div>
            )}

            <form onSubmit={handlePreferencesSave} className="space-y-4">
              <div>
                <label className={labelClass}>Currency</label>

                <select
                  value={selectedCurrency}
                  onChange={(event) =>
                    setSelectedCurrency(
                      event.target.value as UserPreferences["currency"],
                    )
                  }
                  className={inputClass}
                >
                  <option value="ETB">Ethiopian Birr (ETB)</option>
                  <option value="USD">US Dollar (USD)</option>
                  <option value="EUR">Euro (EUR)</option>
                  <option value="GBP">British Pound (GBP)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSavingPreferences}
                className={primaryButtonClass}
              >
                <Save size={17} />
                {isSavingPreferences ? "Saving..." : "Save Preferences"}
              </button>
            </form>
          </section>

          <section id="appearance" className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-purple-50 p-2.5 text-purple-600">
                <Palette size={20} />
              </div>

              <div>
                <h2 className={`font-semibold ${headingClass}`}>Appearance</h2>
                <p className="text-sm text-gray-500">
                  Choose your preferred application theme.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {appearanceOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = theme === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                      isSelected
                        ? isDark
                          ? "border-[#84CC16] bg-[#24332C] text-[#B8F36B]"
                          : "border-[#84CC16] bg-green-50 text-[#17231F]"
                        : isDark
                          ? "border-gray-700 text-gray-300 hover:bg-[#24332C]"
                          : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={22} />

                    <div>
                      <p className="text-sm font-medium">{option.label}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {option.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section id="security" className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-2.5 text-orange-600">
                <Shield size={20} />
              </div>

              <div>
                <h2 className={`font-semibold ${headingClass}`}>Security</h2>
                <p className="text-sm text-gray-500">
                  Update your account password.
                </p>
              </div>
            </div>

            {passwordMessage && (
              <div className={`${messageClass(passwordError)} mb-4`}>
                <p>{passwordMessage}</p>
                <button
                  type="button"
                  onClick={() => setPasswordMessage("")}
                  className="ml-4 font-medium hover:opacity-70"
                >
                  Dismiss
                </button>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className={labelClass}>Current Password</label>

                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passwordData.currentPassword}
                  onChange={(event) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>New Password</label>

                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={passwordData.newPassword}
                  onChange={(event) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Confirm New Password</label>

                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={passwordData.confirmPassword}
                  onChange={(event) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className={primaryButtonClass}
              >
                <Save size={17} />
                {isChangingPassword
                  ? "Changing Password..."
                  : "Change Password"}
              </button>
            </form>
          </section>

          <section
            id="account"
            className={`scroll-mt-6 rounded-xl border p-6 transition-colors ${
              isDark
                ? "border-red-900/60 bg-[#17231F]"
                : "border-red-100 bg-white"
            }`}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-red-50 p-2.5 text-red-600">
                <LogOut size={20} />
              </div>

              <div>
                <h2 className={`font-semibold ${headingClass}`}>Account</h2>
                <p className="text-sm text-gray-500">
                  Manage your account session.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-red-600 transition ${
                isDark
                  ? "border-red-900 hover:bg-red-950/40"
                  : "border-red-200 hover:bg-red-50"
              }`}
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
