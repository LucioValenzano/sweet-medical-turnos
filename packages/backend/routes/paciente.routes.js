import { Router } from "express";
import pacienteController from "../controllers/paciente.controller.js";
import {
  requirePacientePropioOAdmin,
  requireSuperadmin,
} from "../middlewares/auth.middleware.js";

const pacienteRouter = Router();

pacienteRouter.get("/", ...requireSuperadmin, pacienteController.buscar);
pacienteRouter.get("/:id", requirePacientePropioOAdmin, pacienteController.obtenerPorId);
pacienteRouter.post("/", ...requireSuperadmin, pacienteController.crear);
pacienteRouter.put("/:id", requirePacientePropioOAdmin, pacienteController.actualizar);
pacienteRouter.delete("/:id", ...requireSuperadmin, pacienteController.eliminar);

export default pacienteRouter;
