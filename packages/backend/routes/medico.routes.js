import { Router } from "express";
import medicoController from "../controllers/medico.controller.js";

const medicoRouter = Router();

medicoRouter.get("/", medicoController.buscar);
medicoRouter.get("/:id", medicoController.obtenerPorId);
medicoRouter.post("/", medicoController.crear);
medicoRouter.put("/:id", medicoController.actualizar);

export default medicoRouter;
