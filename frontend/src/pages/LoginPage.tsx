import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Wallet } from "lucide-react";

import { useUser } from "../contexts/UserContext";
import { getErrorMessage } from "../utils/error";

interface LoginForm {
  email: string;
  password: string;
}

interface RegistrationState {
  successMessage?: string;
  email?: string;
}

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUser();

  const registrationState = location.state as RegistrationState | null;

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const [formData, setFormData] = useState<LoginForm>({
    email: registrationState?.email ?? "",
    password: "",
  });

  const [errors, setErrors] = useState<Partial<LoginForm>>({});

  const [successMessage, setSuccessMessage] = useState(
    registrationState?.successMessage ?? "",
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setSuccessMessage("");
    setServerError("");
  }

  function validateForm() {
    const newErrors: Partial<LoginForm> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setServerError("");

    try {
      await login(formData.email.trim(), formData.password);

      navigate("/", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error, "Invalid email or password."));
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#17231F] outline-none transition focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 dark:border-gray-700 dark:bg-[#17231F] dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const errorClass = "mt-1 text-sm text-red-500";

  return (
    <div className="flex min-h-screen bg-[#F8FAF9] dark:bg-[#111916]">
      <div className="hidden w-1/2 flex-col justify-between bg-[#17231F] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400 text-[#17231F]">
            <Wallet size={24} />
          </div>
          <span className="text-2xl font-bold">Cashly</span>
        </div>

        <div className="max-w-lg">
          <h1 className="text-5xl font-bold leading-tight">
            Take control of your money.
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Track your income, manage your expenses, and build better financial
            habits with Cashly.
          </p>
        </div>

        <p className="text-sm text-gray-400">
          © 2026 Cashly. All rights reserved.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:hidden">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-lime-400 text-[#17231F]">
              <Wallet size={26} />
            </div>
            <h1 className="mt-3 text-2xl font-bold text-[#17231F] dark:text-white">
              Cashly
            </h1>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-[#17231F] dark:text-white">
              Welcome back
            </h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Enter your details to access your account.
            </p>
          </div>

          {successMessage && (
            <p
              role="status"
              className="mt-5 rounded-lg bg-lime-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-300"
            >
              {successMessage}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className={inputClass}
              />
              {errors.email && <p className={errorClass}>{errors.email}</p>}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-lime-600 hover:text-lime-500"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {errors.password && (
                <p className={errorClass}>{errors.password}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                className="h-4 w-4 rounded accent-lime-500"
              />
              <label
                htmlFor="remember"
                className="text-sm text-gray-600 dark:text-gray-400"
              >
                Remember me
              </label>
            </div>

            {serverError && (
              <p role="alert" className={errorClass}>
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-lime-500 py-3 font-semibold text-[#17231F] transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-lime-600 hover:text-lime-500"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
