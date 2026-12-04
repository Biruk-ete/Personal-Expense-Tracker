import api from "./api";
import type { Currency } from "../types/user.types";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  currency: Currency;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/register", payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", payload);
    return response.data;
  },

  async getProfile(): Promise<AuthUser> {
    const response = await api.get<AuthUser>("/users/profile");
    return response.data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<string> {
    const response = await api.post<string>("/auth/forgot-password", payload);

    return response.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    const response = await api.post<string>("/auth/reset-password", payload);

    return response.data;
  },
};
