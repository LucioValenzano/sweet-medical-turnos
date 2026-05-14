export class NotificationRepository {
    constructor() {
        this.notifications = {}
        this.nextId = 1
        this.cargarNotificacionesDePrueba()
    }

    async obtenerNotificacionesSinLeer(userId){
        const notifications = await this.obtenerPorUsuario(userId)
        return notifications.filter((notification) => !notification.leida)
    }

    async obtenerNotificacionesLeidas(userId){
        const notifications = await this.obtenerPorUsuario(userId)
        return notifications.filter((notification) => notification.leida)
    }

    async marcarNotificacionComoLeida(userId, notificationId) {
        const notifications = await this.obtenerPorUsuario(userId)
        const notificationIndex = notifications.findIndex((notification) => notification.id === notificationId)

        if (notificationIndex === -1) {
            return null
        }
        
        notifications[notificationIndex].leida = true
        notifications[notificationIndex].fechaHoraLeida = new Date().toISOString()
        
        return notifications[notificationIndex]
    }

    async obtenerPorUsuario(userId) {
        return this.notifications[userId] ?? []
    }

    cargarNotificacionesDePrueba() {
        const notificacionesDePrueba = [
            this.crearNotificacionDePrueba({
                userId: 1,
                mensaje: "Tu turno fue confirmado para el 15/05/2026 a las 09:00.",
                leida: false
            }),
            this.crearNotificacionDePrueba({
                userId: 1,
                mensaje: "Recordatorio: tenes un turno pendiente de confirmacion.",
                leida: false
            }),
            this.crearNotificacionDePrueba({
                userId: 1,
                mensaje: "Tu orden medica ya esta disponible para descargar.",
                leida: true,
                fechaHoraLeida: "2026-05-12T18:15:00"
            }),
            this.crearNotificacionDePrueba({
                userId: 2,
                mensaje: "Se cancelo tu turno del 16/05/2026.",
                leida: false
            }),
            this.crearNotificacionDePrueba({
                userId: 2,
                mensaje: "Tu consulta fue reprogramada para el 18/05/2026 a las 11:30.",
                leida: true,
                fechaHoraLeida: "2026-05-13T09:30:00"
            })
        ]

        notificacionesDePrueba.forEach(({ userId, notification }) => {
            if (!this.notifications[userId]) {
                this.notifications[userId] = []
            }

            this.notifications[userId].push(notification)
        })
    }

    crearNotificacionDePrueba({ userId, mensaje, leida, fechaHoraLeida = null }) {
        const notification = {
            id: this.nextId++,
            destinatario: { id: userId },
            remitente: { email: "system@sweetmedical.com" },
            mensaje,
            fechaHoraCreacion: new Date().toISOString(),
            fechaHoraLeida,
            leida
        }

        return { userId, notification }
    }
}
