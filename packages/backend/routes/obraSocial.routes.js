import { Router } from "express";
import obraSocialController from "../controllers/obraSocial.controller.js";

const obraSocialRouter = Router();

obraSocialRouter.get("/", obraSocialController.listar);
obraSocialRouter.get("/:id", obraSocialController.obtenerPorId);
obraSocialRouter.post("/", obraSocialController.crear);

export default obraSocialRouter;
