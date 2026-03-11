import { api } from "./api";
import type { LoginRequest, LoginResponse, User } from "@/types/auth";

interface VerifyResponse {
  valid: boolean;
  user: User;
}

export const authService = {
  login: (credentials: LoginRequest) =>
    api.post<LoginResponse>("/api/v1/auth/login", credentials),

  verify: () =>
    api.get<VerifyResponse>("/api/v1/auth/verify"),

  logout: () =>
    api.post<void>("/api/v1/auth/logout"),
};
