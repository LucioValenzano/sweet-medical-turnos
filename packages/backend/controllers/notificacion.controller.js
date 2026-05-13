import { notificacionService } from "../services/notificacion.service.js";

export class NotificacionController {
    constructor({ notificacionService: service = notificacionService } = {}) {
        this.notificacionService = service;
    }

    obtenerNotificacionesSinLeer = async (req, res, next) => {
        try {
            const { userId } = req.params;


            const notificacionesSinLeer = await this.notificacionService.obtenerNotificacionesSinLeer(userId);

            return res.status(200).json({ status: "success", data: notificacionesSinLeer })
        } catch (error) {
            return next(error)
        }
    }

    obtenerNotificacionesLeidas = async (req, res, next) => {
        try {
            const { userId } = req.params;

            const notificacionesLeidas = await this.notificacionService.obtenerNotificacionesLeidas(userId);

            return res.status(200).json({ status: "success", data: notificacionesLeidas })
        } catch (error) {
            return next(error)
        }
    }

    marcarNotificacionComoLeida = async (req, res, next) => {
        try {
            const { userId } = req.params;
            const { notificationId } = req.params;

            const notificacionesLeidas = await this.notificacionService.marcarNotificacionComoLeida(userId, notificationId);

            return res.status(200).json({ status: "success", data: notificacionesLeidas })
        } catch (error) {
            return next(error)
        }
    }
}

export default new NotificacionController()
