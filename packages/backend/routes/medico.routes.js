import { Router } from "express";
import medicoControllerDefault from "../controllers/medico.controller.js";
import disponibilidadController from "../controllers/disponibilidad.controller.js";


export default function buildMedicoRouter(medicoController = medicoControllerDefault) {
    
const medicoRouter = Router();
    
medicoRouter.get("/", medicoController.buscar);
medicoRouter.get("/:medicoId", medicoController.obtenerPorId);
medicoRouter.post("/", medicoController.crear);
medicoRouter.put("/:medicoId", medicoController.actualizar);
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