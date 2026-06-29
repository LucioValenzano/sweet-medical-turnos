import { authService } from "./authService";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/v1";

export async function apiRequest(endpoint, options = {}) {
  const token = authService.getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    authService.logout();
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/register")
    ) {
      window.location.assign("/login");
    }
    throw new Error(data?.message || "Sesión expirada. Volvé a iniciar sesión.");
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error?.message || "Error inesperado del servidor");
  }

  return data;
}
