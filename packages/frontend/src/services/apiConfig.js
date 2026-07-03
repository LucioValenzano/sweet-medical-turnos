export function resolveApiBaseUrl() {
  const raw = process.env.REACT_APP_API_URL || "http://localhost:8000/v1";
  const trimmed = raw.trim().replace(/\/+$/, "");

  if (trimmed.endsWith("/v1")) {
    return trimmed;
  }

  return `${trimmed}/v1`;
}

export const API_BASE_URL = resolveApiBaseUrl();
