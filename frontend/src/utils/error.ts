import axios from "axios";

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const responseMessage = error.response?.data?.message;

    if (!error.response) {
      return "Unable to connect to the server. Please check your internet connection.";
    }

    if (status === 401) {
      return fallback;
    }

    if (status === 403) {
      return "You do not have permission to perform this action.";
    }

    if (status === 404) {
      return "The requested resource could not be found.";
    }

    if (status === 400 || status === 409 || status === 422) {
      if (Array.isArray(responseMessage)) {
        return responseMessage.join(", ");
      }

      if (typeof responseMessage === "string") {
        return responseMessage;
      }
    }
  }

  return fallback;
}
