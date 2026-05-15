import { NotificationModel } from "../models/notification.model.js";

export class NotificationRepository {
    constructor({ model = NotificationModel } = {}) {
        this.model = model;
    }

    async obtenerNotificacionesSinLeer(userId) {
        return await this.model
            .find({ "destinatario.id": userId, leida: false })
            .sort({ fechaHoraCreacion: -1 })
            .lean();
    }

    async obtenerNotificacionesLeidas(userId) {
        return await this.model
            .find({ "destinatario.id": userId, leida: true })
            .sort({ fechaHoraCreacion: -1 })
            .lean();
    }

    async marcarNotificacionComoLeida(userId, notificationId) {
        return await this.model.findOneAndUpdate(
            { "destinatario.id": userId, id: notificationId },
            {
                $set: {
                    leida: true,
                    fechaHoraLeida: new Date(),
                },
            },
            { new: true, lean: true },
        );
    }

    async save(datosNotificacion) {
        const id = await this.obtenerSiguienteId();
        const notification = new this.model({
            ...datosNotificacion,
            id,
        });

        const notificationGuardada = await notification.save();
        return notificationGuardada.toObject();
    }

    async obtenerSiguienteId() {
        const ultimaNotificacion = await this.model
            .findOne({}, { id: 1 })
            .sort({ id: -1 })
            .lean();

        return (ultimaNotificacion?.id ?? 0) + 1;
    }
}
