import { Router } from "express";
import pacienteController from "../controllers/paciente.controller.js";

const pacienteRouter = Router();

pacienteRouter.get("/", pacienteController.buscar);
pacienteRouter.get("/:id", pacienteController.obtenerPorId);
pacienteRouter.post("/", pacienteController.crear);
pacienteRouter.put("/:id", pacienteController.actualizar);

export default pacienteRouter;
