import { Router } from "express";
import planController from "../controllers/plan.controller.js";

const planRouter = Router();

planRouter.get("/", planController.listar);
planRouter.get("/:id", planController.obtenerPorId);
planRouter.post("/", planController.crear);

export default planRouter;
