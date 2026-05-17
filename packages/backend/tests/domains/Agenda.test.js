import { describe, expect, test, beforeEach } from "@jest/globals";
import Agenda from "../../domain/services/Agenda.js";
import Medico from "../../domain/entities/Medico.js";
import Sede from "../../domain/entities/Sede.js";
import DisponibilidadHoraria from "../../domain/entities/DisponibilidadHoraria.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import { obtenerDiaSemana } from "../../domain/utils/DiaSemana.utils.js";

describe("Agenda - Unitarios", () => {
    let agenda;
    let medico;
    const medicoId = "medico-test-1";
    const duracionTurno = 30;

    beforeEach(() => {
        agenda = new Agenda();

        const sede = new Sede("Clinica Centro", "Av. Siempre Viva 123");
        const diaManana = obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000));

        medico = new Medico(
            { id: "medico-user-1", nombreUsuario: "drlopez" },
            "MN12345",
            "Dr. Lopez",
        );
        medico.id = medicoId;
        medico.disponibilidades = [
            new DisponibilidadHoraria(diaManana, "08:00", "10:00", sede),
        ];
    });

    test("debe generar turnos segun la disponibilidad del medico", () => {
        const turnos = agenda.generarTurnosPara(medico, 2, duracionTurno);

        expect(turnos).toHaveLength(4);
        expect(turnos[0].estado).toBe(EstadoTurno.DISPONIBLE);
        expect(turnos[0].medico.id).toBe(medicoId);
        expect(turnos[0].sede).toBe(medico.disponibilidades[0].sede);
        expect(turnos[0].id).toBeTruthy();
    });

    test("debe guardar los turnos generados en el historial", () => {
        agenda.generarTurnosPara(medico, 2, duracionTurno);

        expect(agenda.historialTurnos).toHaveLength(4);
    });

    test("no genera turnos si el medico no tiene disponibilidad para ese dia", () => {
        medico.disponibilidades = [];

        const turnos = agenda.generarTurnosPara(medico, 2, duracionTurno);

        expect(turnos).toHaveLength(0);
        expect(agenda.historialTurnos).toHaveLength(0);
    });

    test("refrescarTurnosSegunDisponibilidad debe eliminar solo turnos futuros disponibles del medico", () => {
        const turnos = agenda.generarTurnosPara(medico, 2, duracionTurno);

        expect(turnos).toHaveLength(4);

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        expect(agenda.historialTurnos).toHaveLength(0);
    });

    test("refrescarTurnosSegunDisponibilidad no debe eliminar turnos reservados", () => {
        const turnos = agenda.generarTurnosPara(medico, 2, duracionTurno);

        turnos[0].estado = EstadoTurno.RESERVADO;

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        expect(agenda.historialTurnos).toHaveLength(1);
        expect(agenda.historialTurnos[0].estado).toBe(EstadoTurno.RESERVADO);
    });

    test("no debe generar un turno si ya existe uno en la misma fecha y hora", () => {
        const turnosIniciales = agenda.generarTurnosPara(medico, 2, duracionTurno);

        turnosIniciales[0].estado = EstadoTurno.RESERVADO;

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        const nuevosTurnos = agenda.generarTurnosPara(medico, 2, duracionTurno);

        expect(agenda.historialTurnos).toHaveLength(4);
        expect(nuevosTurnos).toHaveLength(3);
    });
});
