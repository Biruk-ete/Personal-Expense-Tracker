import type { Currency } from "../types/user.types";

const exchangeRates: Record<Currency, number> = {
  ETB: 1,
  USD: 180,
  EUR: 200,
  GBP: 230,
};

export function convertCurrency(amount: number, currency: Currency) {
  return amount / exchangeRates[currency];
}

export function formatCurrency(amount: number, currency: Currency) {
  const convertedAmount = convertCurrency(amount, currency);

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertedAmount);
}
