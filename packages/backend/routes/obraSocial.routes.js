import { Router } from "express";
import obraSocialController from "../controllers/obraSocial.controller.js";
import { requireSuperadmin } from "../middlewares/auth.middleware.js";

const obraSocialRouter = Router();

obraSocialRouter.get("/", obraSocialController.listar);
obraSocialRouter.get("/:id", obraSocialController.obtenerPorId);
obraSocialRouter.post("/", ...requireSuperadmin, obraSocialController.crear);
obraSocialRouter.put("/:id", ...requireSuperadmin, obraSocialController.actualizar);
obraSocialRouter.delete("/:id", ...requireSuperadmin, obraSocialController.eliminar);

export default obraSocialRouter;
