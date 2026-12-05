import { createContext } from "react";
import type { ApiRequest } from "../services/apiClient";
import type { LoginCredentials, LoginResponse, User } from "../types/api";

export type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  apiRequest: ApiRequest;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
