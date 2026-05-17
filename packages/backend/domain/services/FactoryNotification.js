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

    static #obtenerIdActor(actor) {
        if (!actor) {
            return null;
        }

        if (typeof actor === "string") {
            return actor;
        }

        if (actor.id) {
            return actor.id;
        }

        if (typeof actor.usuario === "string") {
            return actor.usuario;
        }

        return actor.usuario?.id ?? null;
    }

    static #esMismoActor(actorA, actorB) {
        const idA = this.#obtenerIdActor(actorA);
        const idB = this.#obtenerIdActor(actorB);

        if (idA && idB) {
            return String(idA) === String(idB);
        }

        return actorA === actorB;
    }

    static #obtenerMedicoDestinatario(turno) {
        const medico = turno?.medico;

        if (!medico) {
            return null;
        }

        if (typeof medico.usuario === "string" && medico.usuario.trim()) {
            return { id: medico.usuario, nombreUsuario: medico.usuario };
        }

        if (medico.usuario && typeof medico.usuario === "object") {
            return medico.usuario;
        }

        if (medico.id) {
            return medico;
        }

        return null;
    }

    static obtenerDestinatarioCancelacion(turno) {
        const quienCancelo = this.obtenerUltimoCambioEstado(turno)?.usuario;

        if (!quienCancelo) {
            return null;
        }

        if (this.#esMismoActor(quienCancelo, turno.medico)) {
            return turno.paciente?.usuario ?? turno.paciente ?? null;
        }

        if (this.#esMismoActor(quienCancelo, turno.paciente)) {
            return this.#obtenerMedicoDestinatario(turno);
        }

        return null;
    }

    static handlers = {
        [EstadoTurno.RESERVADO]: (turno) => {
            const destinatario = this.#obtenerMedicoDestinatario(turno);

            return destinatario
                ? new Notification(destinatario, Messages.TURNO.RESERVADO)
                : null;
        },

        [EstadoTurno.CONFIRMADO]: (turno) =>
            new Notification(
                turno.paciente,
                Messages.TURNO.CONFIRMADO
            ),

        [EstadoTurno.CANCELADO]: (turno) => {
            const destinatario = this.obtenerDestinatarioCancelacion(turno);

            return destinatario
                ? new Notification(destinatario, Messages.TURNO.CANCELADO)
                : null;
        },
    };

    static crearSegunEstadoTurno(turno) {
        if (!turno || typeof turno !== "object" || !("estado" in turno)) {
            throw new Error(Messages.TURNO.NO_DISPONIBLE);
        }

        return this.handlers[turno.estado]?.(turno) ?? null;
    }
}

export default FactoryNotification;
