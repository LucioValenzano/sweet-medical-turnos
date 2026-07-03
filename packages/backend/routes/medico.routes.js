import { Router } from "express";
import medicoControllerDefault from "../controllers/medico.controller.js";
import disponibilidadController from "../controllers/disponibilidad.controller.js";
import {
  requireMedicoPropioOAdmin,
  requireSuperadmin,
} from "../middlewares/auth.middleware.js";

export default function buildMedicoRouter(medicoController = medicoControllerDefault, { secure = true } = {}) {
  const writeGuard = secure ? requireSuperadmin : [];
  const medicoWriteGuard = secure ? [requireMedicoPropioOAdmin] : [];

  const medicoRouter = Router();

  medicoRouter.get("/", medicoController.buscar);
  medicoRouter.get("/:medicoId", medicoController.obtenerPorId);
  medicoRouter.post("/", ...writeGuard, medicoController.crear);
  medicoRouter.put("/:medicoId", ...medicoWriteGuard, medicoController.actualizar);
  medicoRouter.delete("/:medicoId", ...writeGuard, medicoController.eliminar);
  medicoRouter.get("/:medicoId/disponibilidad-servicio", medicoController.consultarDisponibilidadPorServicio);
  medicoRouter.get("/:medicoId/disponibilidades", disponibilidadController.obtener);
  medicoRouter.post("/:medicoId/disponibilidades", ...medicoWriteGuard, disponibilidadController.agregar);
  medicoRouter.put("/:medicoId/disponibilidades", ...medicoWriteGuard, disponibilidadController.reemplazar);

  medicoRouter.get("/:medicoId/especialidades", medicoController.obtenerEspecialidades);
  medicoRouter.post("/:medicoId/especialidades", ...medicoWriteGuard, medicoController.agregarEspecialidad);
  medicoRouter.put("/:medicoId/especialidades/:especialidadId", ...medicoWriteGuard, medicoController.actualizarEspecialidad);
  medicoRouter.delete("/:medicoId/especialidades/:especialidadId", ...medicoWriteGuard, medicoController.eliminarEspecialidad);

  medicoRouter.get("/:medicoId/practicas", medicoController.obtenerPracticas);
  medicoRouter.post("/:medicoId/practicas", ...medicoWriteGuard, medicoController.agregarPractica);
  medicoRouter.put("/:medicoId/practicas/:practicaId", ...medicoWriteGuard, medicoController.actualizarPractica);
  medicoRouter.delete("/:medicoId/practicas/:practicaId", ...medicoWriteGuard, medicoController.eliminarPractica);

  return medicoRouter;
}
