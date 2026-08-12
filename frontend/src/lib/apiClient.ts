import { auth } from "@/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

let tokenStore: string | null = null;

export function setAuthToken(token: string | null) {
  tokenStore = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("educli_token", token);
    } else {
      localStorage.removeItem("educli_token");
    }
  }
}

export function getAuthToken(): string | null {
  if (tokenStore) return tokenStore;
  if (typeof window !== "undefined") {
    return localStorage.getItem("educli_token");
  }
  return null;
}

export async function apiClient<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  
  let token = getAuthToken();
  if (!token && typeof window === "undefined") {
    try {
      const session = await auth();
      if ((session?.user as any)?.token) {
        token = (session?.user as any).token;
      }
    } catch (e) {}
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson.error) errorMsg = errJson.error;
    } catch (e) {}
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}
