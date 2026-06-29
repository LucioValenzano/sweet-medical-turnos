import authService from "../services/auth.service.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError.js";
import { Errores } from "../domain/enums/Messages.js";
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
      nombreUsuario: payload.nombreUsuario ?? null,
      roles: payload.roles ?? [],
      pacienteId: payload.pacienteId ?? null,
      medicoId: payload.medicoId ?? null,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireMedicoPropioOAdmin(req, res, next) {
  if (req.user?.roles?.includes(RolUsuario.SUPERADMIN)) {
    return next();
  }

  if (
    req.user?.roles?.includes(RolUsuario.MEDICO) &&
    req.user.medicoId &&
    req.params.medicoId === String(req.user.medicoId)
  ) {
    return next();
  }

  return next(new ForbiddenError(Errores.AUTH.ROL_NO_AUTORIZADO));
}

export function requirePacientePropioOAdmin(req, res, next) {
  if (req.user?.roles?.includes(RolUsuario.SUPERADMIN)) {
    return next();
  }

  if (
    req.user?.roles?.includes(RolUsuario.PACIENTE) &&
    req.user.pacienteId &&
    req.params.id === String(req.user.pacienteId)
  ) {
    return next();
  }

  return next(new ForbiddenError(Errores.AUTH.ROL_NO_AUTORIZADO));
}

export function requireNotificacionPropia(req, res, next) {
  if (
    req.user?.nombreUsuario &&
    req.params.userId === String(req.user.nombreUsuario)
  ) {
    return next();
  }

  return next(new ForbiddenError(Errores.AUTH.ROL_NO_AUTORIZADO));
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
