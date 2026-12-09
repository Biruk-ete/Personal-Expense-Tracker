import api from "./api";
import type { AuthUser } from "./auth.service";
import type { Currency } from "../types/user.types";

export interface UpdateProfilePayload {
  name: string;
  email: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export const userService = {
  async updateProfile(data: UpdateProfilePayload): Promise<AuthUser> {
    const response = await api.patch<AuthUser>("/users/profile", data);
    return response.data;
  },

  async updateCurrency(currency: Currency): Promise<AuthUser> {
    const response = await api.patch<AuthUser>("/users/currency", {
      currency,
    });
    return response.data;
  },

  async changePassword(
    data: ChangePasswordPayload,
  ): Promise<{ message: string }> {
    const response = await api.patch<{ message: string }>(
      "/users/password",
      data,
    );

    return response.data;
  },
};
