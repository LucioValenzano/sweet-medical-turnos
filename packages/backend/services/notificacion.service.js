import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { Errores } from "../domain/enums/Messages.js";
import { NotificationRepository } from "../repository/notification.repository.js";

export class NotificacionService {
    constructor({
        notificationRepository = new NotificationRepository()
    } = {}) {
        this.notificationRepository = notificationRepository;
    }

    async obtenerNotificacionesSinLeer(id) {
        const userId = this.normalizarTextoObligatorio(id, "userId");
        return await this.notificationRepository.obtenerNotificacionesSinLeer(userId);
    }

    async obtenerNotificacionesLeidas(id) {
        const userId = this.normalizarTextoObligatorio(id, "userId");
        return await this.notificationRepository.obtenerNotificacionesLeidas(userId);
    }

    async marcarNotificacionComoLeida(id, notificacionId) {
        const userId = this.normalizarTextoObligatorio(id, "userId");
        const notificationId = this.normalizarId(notificacionId, "notificationId");
        const notification = await this.notificationRepository.marcarNotificacionComoLeida(userId, notificationId);

        if (!notification) {
            throw new NotFoundError(Errores.NOTIFICACION.NO_ENCONTRADA);
        }

        return notification;
    }

    async save(datosNotificacion) {
        this.validarDatosNotificacion(datosNotificacion);

        return await this.notificationRepository.save({
            ...datosNotificacion,
            destinatario: this.normalizarUsuarioNotificacion(datosNotificacion.destinatario, "destinatario"),
            remitente: this.normalizarUsuarioNotificacion(datosNotificacion.remitente, "remitente", false),
        });
    }

    normalizarId(valor, parametro) {
        const numero = Number(valor);
        this.validarEnteroPositivo(numero, parametro);
        return numero;
    }

    normalizarTextoObligatorio(valor, parametro) {
        if (valor === undefined || valor === null) {
            throw new BadRequestError(`${parametro} es obligatorio`);
        }

        const texto = String(valor).trim();

        if (!texto) {
            throw new BadRequestError(`${parametro} es obligatorio`);
        }

        return texto;
    }

    validarDatosNotificacion(datosNotificacion) {
        if (!datosNotificacion || typeof datosNotificacion !== "object") {
            throw new BadRequestError("Los datos de la notificacion son obligatorios");
        }

        if (!datosNotificacion.destinatario || typeof datosNotificacion.destinatario !== "object") {
            throw new BadRequestError("El destinatario de la notificacion es obligatorio");
        }

        if (!datosNotificacion.mensaje || typeof datosNotificacion.mensaje !== "string" || !datosNotificacion.mensaje.trim()) {
            throw new BadRequestError("El mensaje de la notificacion es obligatorio");
        }
    }

    normalizarUsuarioNotificacion(usuario, parametro, obligatorio = true) {
        if (!usuario) {
            if (!obligatorio) {
                return undefined;
            }

            throw new BadRequestError(`El ${parametro} de la notificacion es obligatorio`);
        }

        if (typeof usuario !== "object") {
            throw new BadRequestError(`El ${parametro} de la notificacion es invalido`);
        }

        return {
            ...usuario,
            id: this.normalizarTextoObligatorio(usuario.id ?? usuario._id, `${parametro}.id`),
        };
    }

    validarEnteroPositivo(numero, parametro) {
        if (!Number.isInteger(numero) || numero <= 0) {
            throw new BadRequestError(Errores.TIPO.ENTERO_POSITIVO(parametro));
        }
    }
}

export const notificacionService = new NotificacionService();
