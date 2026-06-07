const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    const mensaje =
      data?.message || data?.error || "Error inesperado del servidor";
    throw new Error(mensaje);
  }

  return data;
}