import Notification from "../entities/Notification.js";
import EstadoTurno from "../enums/EstadoTurno.js";
import { Messages } from "../enums/Messages.js";

class FactoryNotification {
    static obtenerUltimoCambioEstado(turno) {
        if (!turno || typeof turno !== "object" || !("estado" in turno)) {
            throw new Error(Messages.TURNO.NO_DISPONIBLE);
        }
        return turno?.historialEstados?.at(-1) ?? null;
    }

    static obtenerDestinatarioCancelacion(turno) {
        const ultimoCambioCancelacion = this.obtenerUltimoCambioEstado(turno);

        const usuarioQueCancelo = ultimoCambioCancelacion?.usuario;

        if (usuarioQueCancelo === turno.medico?.usuario) {
            return turno.paciente?.usuario ?? null;
        }

        if (usuarioQueCancelo === turno.paciente?.usuario) {
            return turno.medico?.usuario ?? null;
        }

        return null;
    }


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
        {
            const destinatario = this.obtenerDestinatarioCancelacion(turno);

            return destinatario
                ? new Notification(destinatario, Messages.TURNO.CANCELADO)
                : null;
        }
    };

    static crearSegunEstadoTurno(turno) {
        if (!turno || typeof turno !== "object" || !("estado" in turno)) {
            throw new Error(Messages.TURNO.NO_DISPONIBLE);
        }

        return this.handlers[turno.estado]?.(turno) ?? null;
    }
}

export default FactoryNotification;
