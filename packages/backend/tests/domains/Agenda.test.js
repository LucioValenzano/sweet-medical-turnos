import { describe, expect, test, beforeEach } from "@jest/globals";
import Agenda from "../../domain/services/Agenda.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import { obtenerDiaSemana } from "../../domain/utils/diaSemana.utils.js";

describe("Agenda - Unitarios", () => {
    let agenda;
    let medico;
    let especialidad;

    beforeEach(() => {
        agenda = new Agenda();

        especialidad = {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
        };

        medico = {
            id: "medico-1",
            nombre: "Dr. López",
            matricula: "MN12345",
            especialidades: [especialidad],
            practicas: [],
            sedes: [{ nombre: "Clínica Centro", direccion: "Av. Siempre Viva 123" }],
            disponibilidades: [
                {
                    diaSemana: obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000)),
                    horaDesde: "08:00",
                    horaHasta: "10:00",
                },
            ],
        };
    });

    test("debe generar turnos según la disponibilidad del médico", () => {
        const turnos = agenda.generarTurnosPara(especialidad, medico, 2);

        expect(turnos).toHaveLength(4);
        expect(turnos[0].estado).toBe(EstadoTurno.DISPONIBLE);
        expect(turnos[0].medico.id).toBe("medico-1");
        expect(turnos[0].especialidad).toBe(especialidad);
        expect(turnos[0].costo).toBe(5000);
    });

    test("debe guardar los turnos generados en el historial", () => {
        agenda.generarTurnosPara(especialidad, medico, 2);

        expect(agenda.historialTurnos).toHaveLength(4);
    });

    test("debe lanzar error si el médico no tiene la especialidad o práctica", () => {
        const otraEspecialidad = {
            nombre: "Dermatología",
            duracionTurnoEnMins: 30,
            costoConsulta: 7000,
        };

        expect(() => {
            agenda.generarTurnosPara(otraEspecialidad, medico, 2);
        }).toThrow();
    });

    test("refrescarTurnosSegunDisponibilidad debe eliminar solo turnos futuros disponibles del médico", () => {
        const turnos = agenda.generarTurnosPara(especialidad, medico, 2);

        expect(turnos).toHaveLength(4);

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        expect(agenda.historialTurnos).toHaveLength(0);
    });

    test("refrescarTurnosSegunDisponibilidad no debe eliminar turnos reservados", () => {
        const turnos = agenda.generarTurnosPara(especialidad, medico, 2);

        turnos[0].estado = EstadoTurno.RESERVADO;

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        expect(agenda.historialTurnos).toHaveLength(1);
        expect(agenda.historialTurnos[0].estado).toBe(EstadoTurno.RESERVADO);
    });

    test("no debe generar un turno si ya existe uno ocupado en la misma fecha y hora", () => {
        const turnosIniciales = agenda.generarTurnosPara(especialidad, medico, 2);

        turnosIniciales[0].estado = EstadoTurno.RESERVADO;

        agenda.refrescarTurnosSegunDisponibilidad(medico);

        const nuevosTurnos = agenda.generarTurnosPara(especialidad, medico, 2);

        expect(agenda.historialTurnos).toHaveLength(4);
        expect(nuevosTurnos).toHaveLength(3);
    });
});