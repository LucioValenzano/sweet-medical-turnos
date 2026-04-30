import { Router } from "express";
import disponibilidadController from "../controllers/disponibilidad.controller.js";

const disponibilidadRouter = Router();

disponibilidadRouter.get(
  "/:medicoId/disponibilidades",
  disponibilidadController.obtener,
);

disponibilidadRouter.post(
  "/:medicoId/disponibilidades",
  disponibilidadController.agregar,
);

disponibilidadRouter.put(
  "/:medicoId/disponibilidades",
  disponibilidadController.reemplazar,
);

export default disponibilidadRouter;