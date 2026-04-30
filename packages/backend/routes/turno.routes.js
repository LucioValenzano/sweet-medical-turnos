import { Router } from "express";
import turnoController from "../controllers/turno.controller.js";

const turnoRouter = Router();

turnoRouter.get("/", turnoController.listar);
turnoRouter.post("/generar-disponibles", turnoController.generarDisponibles);
turnoRouter.post("/generar-nuevos-disponibles", turnoController.regenerarPorCambioDisponibilidad);

export default turnoRouter;