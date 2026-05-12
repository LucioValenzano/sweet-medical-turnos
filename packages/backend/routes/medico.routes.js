import { Router } from "express";
import medicoController from "../controllers/medico.controller.js";
import disponibilidadController from "../controllers/disponibilidad.controller.js";

const medicoRouter = Router();

medicoRouter.get("/", medicoController.buscar);
medicoRouter.get("/:id", medicoController.obtenerPorId);
medicoRouter.post("/", medicoController.crear);
medicoRouter.put("/:id", medicoController.actualizar);
medicoRouter.get("/:medicoId/disponibilidades", disponibilidadController.obtener);
medicoRouter.post("/:medicoId/disponibilidades", disponibilidadController.agregar);
medicoRouter.put("/:medicoId/disponibilidades", disponibilidadController.reemplazar);

export default medicoRouter;
