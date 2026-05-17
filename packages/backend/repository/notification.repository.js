import { NotificationModel, UsuarioNotificacionModel } from "../models/notification.model.js";

export class NotificationRepository {
    constructor({ model = NotificationModel, userModel = UsuarioNotificacionModel } = {}) {
        this.model = model;
        this.userModel = userModel;
    }

    async obtenerNotificacionesSinLeer(userId) {
        const notifications = await this.model
            .find({ destinatario: userId, leida: false })
            .sort({ fechaHoraCreacion: -1 })
            .populate("destinatario")
            .populate("remitente")
            .lean();

        return notifications.map((notification) => this.normalizarNotificacion(notification));
    }

    async obtenerNotificacionesLeidas(userId) {
        const notifications = await this.model
            .find({ destinatario: userId, leida: true })
            .sort({ fechaHoraCreacion: -1 })
            .populate("destinatario")
            .populate("remitente")
            .lean();

        return notifications.map((notification) => this.normalizarNotificacion(notification));
    }

    async marcarNotificacionComoLeida(userId, notificationId) {
        const notification = await this.model.findOneAndUpdate(
            { destinatario: userId, id: notificationId },
            {
                $set: {
                    leida: true,
                    fechaHoraLeida: new Date(),
                },
            },
            { new: true },
        )
            .populate("destinatario")
            .populate("remitente")
            .lean();

        return this.normalizarNotificacion(notification);
    }

    async save(datosNotificacion) {
        const id = await this.obtenerSiguienteId();
        const destinatario = await this.guardarUsuarioNotificacion(datosNotificacion.destinatario);
        const remitente = await this.guardarUsuarioNotificacion(datosNotificacion.remitente);
        const notification = new this.model({
            ...datosNotificacion,
            destinatario,
            remitente,
            id,
        });

        const notificationGuardada = await notification.save();
        await notificationGuardada.populate("destinatario");
        await notificationGuardada.populate("remitente");
        return this.normalizarNotificacion(notificationGuardada.toObject());
    }

    async obtenerSiguienteId() {
        const ultimaNotificacion = await this.model
            .findOne({}, { id: 1 })
            .sort({ id: -1 })
            .lean();

        return (ultimaNotificacion?.id ?? 0) + 1;
    }

    async guardarUsuarioNotificacion(usuario = {}) {
        const id = usuario.id ?? usuario._id ?? "system@sweetmedical.com";
        const documento = {
            _id: id,
            nombreUsuario: usuario.nombreUsuario,
            email: usuario.email,
        };

        await this.userModel.findByIdAndUpdate(id, documento, {
            upsert: true,
            returnDocument: "after",
            runValidators: true,
            setDefaultsOnInsert: true,
        });

        return id;
    }

    normalizarNotificacion(notification) {
        if (!notification) {
            return notification;
        }

        return {
            ...notification,
            destinatario: this.normalizarUsuario(notification.destinatario),
            remitente: this.normalizarUsuario(notification.remitente),
        };
    }

    normalizarUsuario(usuario) {
        if (!usuario || typeof usuario !== "object") {
            return usuario;
        }

        return {
            id: usuario._id ?? usuario.id,
            nombreUsuario: usuario.nombreUsuario,
            email: usuario.email,
        };
    }
}
