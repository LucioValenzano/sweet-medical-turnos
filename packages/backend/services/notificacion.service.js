import { BadRequestError, NotFoundError } from "../errors/AppError.js"
import { Errores } from "../domain/enums/Messages.js";
import { NotificationRepository } from "../repository/notification.repository.js";

export class NotificacionService {
    constructor({
        notificationRepository = new NotificationRepository()
                } = {}) {
        this.notificationRepository = notificationRepository;
    }

    async obtenerNotificacionesSinLeer(id){
        const userId = this.normalizarId(id, "userId")
        const notificaciones = await this.notificationRepository.obtenerNotificacionesSinLeer(userId)
        return notificaciones
    }

    async obtenerNotificacionesLeidas(id){
        const userId = this.normalizarId(id, "userId")
        const notificaciones = await this.notificationRepository.obtenerNotificacionesLeidas(userId)
        return notificaciones
    }

    async marcarNotificacionComoLeida(id, notificacionId){
        const userId = this.normalizarId(id, "userId")
        const notificationId = this.normalizarId(notificacionId, "notificationId")
        const notification = await this.notificationRepository.marcarNotificacionComoLeida(userId, notificationId)

        if (!notification) {
            throw new NotFoundError(Errores.NOTIFICACION.NO_ENCONTRADA)
        }

        return notification
    }

    normalizarId(valor, parametro) {
        const numero = Number(valor)
        this.validarEnteroPositivo(numero, parametro)
        return numero
    }

    validarEnteroPositivo(numero, parametro) {
        if (!Number.isInteger(numero) || numero <= 0) {
            throw new BadRequestError(Errores.TIPO.ENTERO_POSITIVO(parametro))
        }
    }
}

export const notificacionService = new NotificacionService()
