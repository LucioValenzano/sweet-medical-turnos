import { Router } from "express";
import pacienteController from "../controllers/paciente.controller.js";
import { requireSuperadmin } from "../middlewares/auth.middleware.js";

const pacienteRouter = Router();

pacienteRouter.get("/", ...requireSuperadmin, pacienteController.buscar);
pacienteRouter.get("/:id", pacienteController.obtenerPorId);
pacienteRouter.post("/", pacienteController.crear);
pacienteRouter.put("/:id", ...requireSuperadmin, pacienteController.actualizar);
pacienteRouter.delete("/:id", ...requireSuperadmin, pacienteController.eliminar);

export default pacienteRouter;
