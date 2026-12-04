import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Wallet } from "lucide-react";

import { authService } from "../services/auth.service";
import { getErrorMessage } from "../utils/error";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const message = await authService.forgotPassword({
        email: email.trim(),
      });

      setSuccessMessage(message);
    } catch (error) {
      setError(
        getErrorMessage(error, "Unable to send the password reset email."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#17231F] outline-none transition focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 dark:border-gray-700 dark:bg-[#17231F] dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const errorClass = "mt-2 text-sm text-red-500";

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

          <Link
            to="/login"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-lime-600 dark:text-gray-400 dark:hover:text-lime-400"
          >
            <ArrowLeft size={18} />
            Back to login
          </Link>

          <div>
            <h2 className="text-3xl font-bold text-[#17231F] dark:text-white">
              Forgot your password?
            </h2>
            <p className="mt-3 leading-6 text-gray-500 dark:text-gray-400">
              Enter the email address associated with your account. We will send
              you a link to reset your password.
            </p>
          </div>

          {successMessage && (
            <p
              role="status"
              className="mt-6 rounded-lg bg-lime-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-300"
            >
              {successMessage}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setSuccessMessage("");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className={inputClass}
              />
              {error && !email.trim() && <p className={errorClass}>{error}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-lime-500 py-3 font-semibold text-[#17231F] transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-semibold text-lime-600 hover:text-lime-500"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
