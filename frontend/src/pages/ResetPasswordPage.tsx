import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Wallet } from "lucide-react";

import { useTheme } from "../contexts/ThemeContext";
import { authService } from "../services/auth.service";
import { getErrorMessage } from "../utils/error";

function ResetPasswordPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token") ?? "";
  const isValidToken = /^[a-f0-9]{64}$/i.test(token);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isValidToken) {
      setError("This password reset link is invalid.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      const message = await authService.resetPassword({
        token,
        newPassword,
      });

      setSuccess(
        typeof message === "string"
          ? message
          : "Your password has been reset successfully.",
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`flex min-h-screen ${
        isDark ? "bg-[#111916] text-white" : "bg-[#F8FAF9] text-gray-900"
      }`}
    >
      <div className="hidden w-1/2 flex-col justify-between bg-[#17231F] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#B8F36B] p-3 text-[#17231F]">
            <Wallet size={28} />
          </div>
          <span className="text-2xl font-bold">Cashly</span>
        </div>

        <div className="max-w-md">
          <h1 className="mb-4 text-4xl font-bold leading-tight">
            Secure your financial journey.
          </h1>
          <p className="text-lg text-gray-300">
            Create a new password to keep your account safe and your finances
            organized.
          </p>
        </div>

        <p className="text-sm text-gray-400">
          © 2026 Cashly. Manage your money with confidence.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-[#B8F36B] p-3 text-[#17231F]">
              <Wallet size={24} />
            </div>
            <span className="text-2xl font-bold">Cashly</span>
          </div>

          <Link
            to="/login"
            className={`mb-8 inline-flex items-center gap-2 text-sm ${
              isDark
                ? "text-gray-400 hover:text-white"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ArrowLeft size={16} />
            Back to login
          </Link>

          <h2 className="mb-2 text-3xl font-bold">Reset your password</h2>
          <p className={`mb-8 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Enter a new password for your Cashly account.
          </p>

          {!isValidToken ? (
            <div>
              <p className="mb-6 rounded-lg bg-red-500/10 p-4 text-sm text-red-500">
                This password reset link is invalid or missing. Please request a
                new reset link.
              </p>
              <Link
                to="/forgot-password"
                className="font-medium text-lime-600 hover:text-lime-500"
              >
                Request a new reset link
              </Link>
            </div>
          ) : success ? (
            <div>
              <p className="mb-6 rounded-lg bg-green-500/10 p-4 text-sm text-green-600">
                {success}
              </p>
              <button
                onClick={() => navigate("/login")}
                className="w-full rounded-lg bg-[#B8F36B] px-4 py-3 font-semibold text-[#17231F] transition hover:bg-[#a8e65c]"
              >
                Go to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-2 block text-sm font-medium"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Enter your new password"
                    required
                    minLength={8}
                    maxLength={72}
                    className={`w-full rounded-lg border px-4 py-3 pr-12 outline-none transition focus:border-lime-500 ${
                      isDark
                        ? "border-[#34443B] bg-[#17231F] text-white placeholder:text-gray-500"
                        : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-400"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Use between 8 and 72 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Confirm your new password"
                    required
                    maxLength={72}
                    className={`w-full rounded-lg border px-4 py-3 pr-12 outline-none transition focus:border-lime-500 ${
                      isDark
                        ? "border-[#34443B] bg-[#17231F] text-white placeholder:text-gray-500"
                        : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-400"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-[#B8F36B] px-4 py-3 font-semibold text-[#17231F] transition hover:bg-[#a8e65c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Resetting password..." : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
