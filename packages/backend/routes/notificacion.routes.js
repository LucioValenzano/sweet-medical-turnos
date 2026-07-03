import { Router } from "express";
import notificacionController from "../controllers/notificacion.controller.js";
import { requireNotificacionPropia } from "../middlewares/auth.middleware.js";

const notificacionRouter = Router();

notificacionRouter.get(
  "/:userId/notificacionesSinLeer",
  requireNotificacionPropia,
  notificacionController.obtenerNotificacionesSinLeer,
);
notificacionRouter.get(
  "/:userId/notificacionesLeidas",
  requireNotificacionPropia,
  notificacionController.obtenerNotificacionesLeidas,
);
notificacionRouter.patch(
  "/:userId/:notificationId/leida",
  requireNotificacionPropia,
  notificacionController.marcarNotificacionComoLeida,
);

export default notificacionRouter;
