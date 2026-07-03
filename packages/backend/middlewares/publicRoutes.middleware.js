import { authenticate } from "./auth.middleware.js";

const PUBLIC_ROUTES = [
  { method: "POST", pattern: /^\/v1\/auth\/login\/?$/ },
  { method: "POST", pattern: /^\/v1\/auth\/register\/?$/ },
  { method: "GET", pattern: /^\/v1\/obras-sociales\/?$/ },
  { method: "GET", pattern: /^\/v1\/obras-sociales\/[^/]+\/?$/ },
  { method: "GET", pattern: /^\/v1\/planes\/?$/ },
  { method: "GET", pattern: /^\/v1\/planes\/[^/]+\/?$/ },
  { method: "GET", pattern: /^\/v1\/medicos\/?$/ },
  { method: "GET", pattern: /^\/v1\/medicos\/[^/]+(\/.*)?\/?$/ },
  { method: "GET", pattern: /^\/v1\/turnos\/disponibles\/?$/ },
];

function isPublicRoute(method, path) {
  const normalizedPath = path.split("?")[0].replace(/\/+$/, "") || "/";

  return PUBLIC_ROUTES.some(
    (route) => route.method === method && route.pattern.test(normalizedPath),
  );
}

export function requireAuthUnlessPublic(req, res, next) {
  const path = req.originalUrl.split("?")[0];

  if (isPublicRoute(req.method, path)) {
    return next();
  }

  return authenticate(req, res, next);
}
