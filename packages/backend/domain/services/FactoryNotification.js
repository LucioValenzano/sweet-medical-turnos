import Notification from "../entities/Notification.js";
import EstadoTurno from "../enums/EstadoTurno.js";
import { Messages } from "../enums/Messages.js";

class FactoryNotification {
    // No me gustaba hacerlo con un switch asi que hice un objeto con los handlers(me lo sugirio la IA), es mas facil de mantener y agregar nuevos estados
    static handlers = {
        [EstadoTurno.RESERVADO]: (turno) =>
            new Notification(
                turno.medico,
                Messages.TURNO.RERSERVADO
            ),

        [EstadoTurno.CONFIRMADO]: (turno) =>
            new Notification(
                turno.paciente,
                Messages.TURNO.CONFIRMADO
            ),

        [EstadoTurno.CANCELADO]: (turno) =>
            new Notification(
                turno.paciente,
                Messages.TURNO.CANCELADO
            )
    };

    static crearSegunEstadoTurno(turno) {
        return this.handlers[turno.estado]?.(turno) ?? null;
    }

}

export default FactoryNotification;
