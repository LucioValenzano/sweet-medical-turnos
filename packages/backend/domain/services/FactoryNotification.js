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

    static #normalizarDestinatario(actor) {
        if (!actor) {
            return null;
        }

        if (typeof actor === "string" && actor.trim()) {
            return { id: actor.trim(), nombreUsuario: actor.trim() };
        }

        if (typeof actor !== "object") {
            return null;
        }

        if (actor.usuario && typeof actor.usuario === "object") {
            const id =
                actor.usuario.id ??
                actor.usuario.nombreUsuario ??
                actor.id ??
                (actor._id != null ? String(actor._id) : null);

            if (!id) {
                return null;
            }

            return {
                id: String(id),
                nombreUsuario: actor.usuario.nombreUsuario ?? actor.nombre,
                email: actor.usuario.email ?? actor.email,
            };
        }

        if (typeof actor.usuario === "string" && actor.usuario.trim()) {
            return {
                id: actor.usuario.trim(),
                nombreUsuario: actor.usuario.trim(),
                email: actor.email,
            };
        }

        const id =
            actor.id ??
            (actor._id != null ? String(actor._id) : null) ??
            actor.email ??
            actor.nombreUsuario;

        if (!id) {
            return null;
        }

        return {
            id: String(id),
            nombreUsuario: actor.nombreUsuario ?? actor.nombre ?? String(id),
            email: actor.email,
        };
    }

    static #obtenerMedicoDestinatario(turno) {
        return this.#normalizarDestinatario(turno?.medico);
    }

    static #obtenerPacienteDestinatario(turno) {
        const paciente = turno?.paciente;

        if (!paciente) {
            return null;
        }

        return (
            this.#normalizarDestinatario(paciente.usuario) ??
            this.#normalizarDestinatario(paciente)
        );
    }

    static obtenerDestinatarioCancelacion(turno) {
        const quienCancelo = this.obtenerUltimoCambioEstado(turno)?.usuario;

        if (!quienCancelo) {
            return null;
        }

        if (this.#esMismoActor(quienCancelo, turno.medico)) {
            return this.#obtenerPacienteDestinatario(turno);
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

        [EstadoTurno.CONFIRMADO]: (turno) => {
            const destinatario = this.#obtenerPacienteDestinatario(turno);

            return destinatario
                ? new Notification(destinatario, Messages.TURNO.CONFIRMADO)
                : null;
        },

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
