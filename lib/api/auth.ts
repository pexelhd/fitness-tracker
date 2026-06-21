import { apiRequest, setTokens, clearTokens } from "./client";

export interface User {
  id: string;
  email: string;
  name: string;
  accentColor: string;
  isPremium: boolean;
  createdAt?: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function signup(email: string, password: string, name: string): Promise<User> {
  const data = await apiRequest<AuthResponse>("/auth/signup", {
    method: "POST",
    body: { email, password, name },
  });
  await setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function login(email: string, password: string): Promise<User> {
  const data = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  await setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest("/auth/logout", { method: "POST", skipRetry: true });
  } catch {
    // ignore — we're logging out locally either way
  } finally {
    await clearTokens();
  }
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>("/auth/me");
}

export async function updateProfile(updates: {
  name?: string;
  accentColor?: string;
}): Promise<User> {
  return apiRequest<User>("/auth/me", { method: "PATCH", body: updates });
}
