import { Router } from "express";
import planController from "../controllers/plan.controller.js";
import { requireSuperadmin } from "../middlewares/auth.middleware.js";

const planRouter = Router();

planRouter.get("/", planController.listar);
planRouter.get("/:id", planController.obtenerPorId);
planRouter.post("/", ...requireSuperadmin, planController.crear);
planRouter.put("/:id", ...requireSuperadmin, planController.actualizar);
planRouter.delete("/:id", ...requireSuperadmin, planController.eliminar);

export default planRouter;
