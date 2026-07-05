import { describe, expect, test } from "@jest/globals";
import FactoryNotification from "../../domain/services/FactoryNotification.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import { Messages } from "../../domain/enums/Messages.js";

describe("FactoryNotification - Unitarios", () => {
    const medicoId = "507f1f77bcf86cd799439020";
    const pacienteId = "507f1f77bcf86cd799439010";

    const turnoBase = {
        estado: EstadoTurno.DISPONIBLE,
        medico: {
            id: medicoId,
            usuario: "drlopez",
            nombre: "Dr. Lopez",
            matricula: "MN1",
        },
        paciente: {
            id: pacienteId,
            usuario: { id: "user-paciente", nombreUsuario: "jpaciente" },
            nombre: "Juan Paciente",
        },
        historialEstados: [],
    };

    test("RESERVADO notifica al medico del turno", () => {
        const turno = { ...turnoBase, estado: EstadoTurno.RESERVADO };
        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).not.toBeNull();
        expect(notification.mensaje).toBe(Messages.TURNO.RESERVADO);
        expect(notification.destinatario.id).toBe("drlopez");
    });

    test("CONFIRMADO notifica al paciente del turno", () => {
        const turno = { ...turnoBase, estado: EstadoTurno.CONFIRMADO };
        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).not.toBeNull();
        expect(notification.mensaje).toBe(Messages.TURNO.CONFIRMADO);
        expect(notification.destinatario.id).toBe("user-paciente");
    });

    test("CANCELADO notifica al medico cuando cancela el paciente", () => {
        const paciente = turnoBase.paciente;
        const turno = {
            ...turnoBase,
            estado: EstadoTurno.CANCELADO,
            historialEstados: [
                {
                    estado: EstadoTurno.CANCELADO,
                    usuario: paciente,
                    motivo: "No puedo asistir",
                },
            ],
        };

        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).not.toBeNull();
        expect(notification.mensaje).toBe(Messages.TURNO.CANCELADO);
        expect(notification.destinatario.id).toBe("drlopez");
    });

    test("CANCELADO notifica al paciente cuando cancela el medico", () => {
        const turno = {
            ...turnoBase,
            estado: EstadoTurno.CANCELADO,
            historialEstados: [
                {
                    estado: EstadoTurno.CANCELADO,
                    usuario: turnoBase.medico,
                    motivo: "Medico no disponible",
                },
            ],
        };

        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).not.toBeNull();
        expect(notification.destinatario.id).toBe("user-paciente");
    });

    test("CANCELADO notifica al paciente embebido solo con id cuando cancela el medico", () => {
        const turno = {
            ...turnoBase,
            paciente: {
                id: pacienteId,
                nombre: "Juan Paciente",
                dni: "12345678",
            },
            estado: EstadoTurno.CANCELADO,
            historialEstados: [
                {
                    estado: EstadoTurno.CANCELADO,
                    usuario: turnoBase.medico,
                    motivo: "Medico no disponible",
                },
            ],
        };

        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).not.toBeNull();
        expect(notification.destinatario.id).toBe(pacienteId);
    });

    test("CANCELADO no crea notificacion si el medico cancela turno sin paciente", () => {
        const turno = {
            ...turnoBase,
            paciente: null,
            estado: EstadoTurno.CANCELADO,
            historialEstados: [
                {
                    estado: EstadoTurno.CANCELADO,
                    usuario: turnoBase.medico,
                    motivo: "Libero el turno",
                },
            ],
        };

        const notification = FactoryNotification.crearSegunEstadoTurno(turno);

        expect(notification).toBeNull();
    });
});
