import authService from "../services/auth.service.js";
import { UnauthorizedError } from "../errors/AppError.js";
import { RolUsuario } from "../domain/enums/RolUsuario.js";

export function authenticate(req, res, next) {
  const authorization = req.headers.authorization ?? "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new UnauthorizedError());
  }

  try {
    const payload = authService.verificarToken(token);

    req.user = {
      id: payload.sub,
      roles: payload.roles ?? [],
      pacienteId: payload.pacienteId ?? null,
      medicoId: payload.medicoId ?? null,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function authorizeRoles(...rolesPermitidos) {
  return (req, res, next) => {
    try {
      authService.asegurarRol(req.user, rolesPermitidos);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export const requireSuperadmin = [
  authenticate,
  authorizeRoles(RolUsuario.SUPERADMIN),
];
