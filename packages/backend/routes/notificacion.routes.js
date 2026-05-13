import { Router } from "express";
import notificacionController from "../controllers/notificacion.controller.js";

const notificacionRouter = Router();

notificacionRouter.get("/:userId/notificacionesSinLeer", notificacionController.obtenerNotificacionesSinLeer);
notificacionRouter.get("/:userId/notificacionesLeidas", notificacionController.obtenerNotificacionesLeidas);
notificacionRouter.patch("/:userId/:notificationId/leida", notificacionController.marcarNotificacionComoLeida);

export default notificacionRouter;
