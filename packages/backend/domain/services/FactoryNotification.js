import Notification from "../entities/Notification.js";
import EstadoTurno from "../enums/EstadoTurno.js";

class FactoryNotification {
    // No me gustaba hacerlo con un switch asi que hice un objeto con los handlers(me lo sugirio la IA), es mas facil de mantener y agregar nuevos estados
    static handlers = {
        [EstadoTurno.RESERVADO]: (turno) => {
            const servicio =
                turno.especialidad?.nombre ??
                turno.practica?.nombre ??
                "servicio";

            return new Notification(
                turno.medico,
                `Nuevo turno reservado por ${turno.paciente.nombre} para ${servicio}`
            );
        },

        [EstadoTurno.ACEPTADO]: (turno) =>
            new Notification(
                turno.paciente,
                `Tu turno fue aceptado`
            ),

        [EstadoTurno.CANCELADO]: (turno) =>
            new Notification(
                turno.paciente,
                `El turno fue cancelado`
            )
    };

    static crearSegunEstadoTurno(turno) {
        return this.handlers[turno.estado]?.(turno) ?? null;
    }

}

export default FactoryNotification;