import { Router } from "express";
import medicoControllerDefault from "../controllers/medico.controller.js";
import disponibilidadController from "../controllers/disponibilidad.controller.js";
import { authenticate, authorizeRoles, requireSuperadmin } from "../middlewares/auth.middleware.js";
import { ForbiddenError } from "../errors/AppError.js";
import { Errores } from "../domain/enums/Messages.js";
import { RolUsuario } from "../domain/enums/RolUsuario.js";


export default function buildMedicoRouter(medicoController = medicoControllerDefault, { secure = true } = {}) {
  const writeGuard = secure ? requireSuperadmin : [];

  function requireMedicoPropioOAdmin(req, res, next) {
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

  const medicoWriteGuard = secure
    ? [authenticate, requireMedicoPropioOAdmin]
    : [];
    
const medicoRouter = Router();
    
medicoRouter.get("/", medicoController.buscar);
medicoRouter.get("/:medicoId", medicoController.obtenerPorId);
medicoRouter.post("/", ...writeGuard, medicoController.crear);
medicoRouter.put("/:medicoId", ...medicoWriteGuard, medicoController.actualizar);
medicoRouter.delete("/:medicoId", ...writeGuard, medicoController.eliminar);
medicoRouter.get("/:medicoId/disponibilidad-servicio", medicoController.consultarDisponibilidadPorServicio);
medicoRouter.get("/:medicoId/disponibilidades", disponibilidadController.obtener);
medicoRouter.post("/:medicoId/disponibilidades", disponibilidadController.agregar);
medicoRouter.put("/:medicoId/disponibilidades", disponibilidadController.reemplazar);

// especialidades
medicoRouter.get("/:medicoId/especialidades", medicoController.obtenerEspecialidades);
medicoRouter.post("/:medicoId/especialidades", medicoController.agregarEspecialidad);
medicoRouter.put("/:medicoId/especialidades/:especialidadId", medicoController.actualizarEspecialidad);
medicoRouter.delete("/:medicoId/especialidades/:especialidadId", medicoController.eliminarEspecialidad);

// practicas
medicoRouter.get("/:medicoId/practicas", medicoController.obtenerPracticas);
medicoRouter.post("/:medicoId/practicas", medicoController.agregarPractica);
medicoRouter.put("/:medicoId/practicas/:practicaId", medicoController.actualizarPractica);
medicoRouter.delete("/:medicoId/practicas/:practicaId", medicoController.eliminarPractica);

return medicoRouter;
}