import { readResponse } from "./apiClient";
import type {
  LoginCredentials,
  LoginResponse,
  RefreshResponse,
  RegisterInput,
  RegisterResponse,
} from "../types/api";

const API_URL = `${import.meta.env.VITE_API_URL ?? ""}/api/auth`;

export async function registerApi(userData: RegisterInput) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return readResponse<RegisterResponse>(response);
}

export async function loginApi(credentials: LoginCredentials) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  return readResponse<LoginResponse>(response);
}

export async function refreshApi() {
  const response = await fetch(`${API_URL}/refresh`, {
    method: "POST",
    credentials: "include",
  });

  return readResponse<RefreshResponse>(response);
}

export async function logoutApi() {
  const response = await fetch(`${API_URL}/logout`, {
    method: "POST",
    credentials: "include",
  });

  return readResponse<{ message: string }>(response);
}
