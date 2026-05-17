import { describe, expect, test, jest, beforeEach } from "@jest/globals";
import { DisponibilidadService } from "../../services/disponibilidad.service.js";
import Medico from "../../domain/entities/Medico.js";
import { BadRequestError, NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";

const SEDE = "Clinica Centro";

const disponibilidadValida = {
    diaSemana: "LUNES",
    horaDesde: "09:00",
    horaHasta: "13:00",
    sede: SEDE,
};

describe("DisponibilidadService - Unitarios", () => {
    let medicoService;
    let turnoService;
    let service;
    let medico;

    beforeEach(() => {
        medico = new Medico("jperez", "MP12345", "Juan Pérez");
        medico.id = "medico-123";

        medicoService = {
            obtenerEntidadMedicoPorId: jest.fn().mockResolvedValue(medico),
            guardarDisponibilidades: jest.fn().mockResolvedValue(undefined),
        };

        turnoService = {
            generarTurnosDisponiblesAsync: jest.fn(),
            regenerarTurnosPorCambioDisponibilidadAsync: jest.fn(),
        };

        service = new DisponibilidadService({ medicoService, turnoService });
    });

    describe("obtenerDisponibilidades", () => {
        test("un medico sin disponibilidades", async () => {
            const resultado = await service.obtenerDisponibilidades("id-123");

            expect(resultado).toEqual([]);
        });

        test("medico inexistente", async () => {
            medicoService.obtenerEntidadMedicoPorId.mockRejectedValue(
                new NotFoundError("Médico no encontrado"),
            );

            await expect(service.obtenerDisponibilidades("id-inexistente")).rejects.toThrow(
                NotFoundError,
            );
        });
    });

    describe("agregarDisponibilidad", () => {
        test("agrega una disponibilidad correctamente", async () => {
            const resultado = await service.agregarDisponibilidad("id-123", disponibilidadValida);

            expect(resultado).toHaveLength(1);
            expect(resultado[0].diaSemana).toBe("LUNES");
            expect(resultado[0].horaDesde).toBe("09:00");
            expect(resultado[0].horaHasta).toBe("13:00");
            expect(medicoService.guardarDisponibilidades).toHaveBeenCalled();
            expect(turnoService.generarTurnosDisponiblesAsync).toHaveBeenCalledWith("id-123");
        });

        test("dia de la semana es requerido", async () => {
            await expect(
                service.agregarDisponibilidad("id-123", {
                    horaDesde: "09:00",
                    horaHasta: "13:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(BadRequestError);
        });

        test("hora desde es requerida", async () => {
            await expect(
                service.agregarDisponibilidad("id-123", {
                    diaSemana: "LUNES",
                    horaHasta: "13:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(BadRequestError);
        });

        test("hora hasta es requerida", async () => {
            await expect(
                service.agregarDisponibilidad("id-123", {
                    diaSemana: "LUNES",
                    horaDesde: "09:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(BadRequestError);
        });

        test("dia de la semana invalido", async () => {
            await expect(
                service.agregarDisponibilidad("id-123", {
                    diaSemana: "MIERCLS",
                    horaDesde: "09:00",
                    horaHasta: "13:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(BadRequestError);
        });

        test("inconsistencia en horarios", async () => {
            await expect(
                service.agregarDisponibilidad("id-123", {
                    diaSemana: "LUNES",
                    horaDesde: "14:00",
                    horaHasta: "09:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(UnprocessableEntityError);
        });

        test("solapamiento de disponibilidades", async () => {
            await service.agregarDisponibilidad("id-123", disponibilidadValida);

            await expect(
                service.agregarDisponibilidad("id-123", {
                    diaSemana: "LUNES",
                    horaDesde: "11:00",
                    horaHasta: "15:00",
                    sede: SEDE,
                }),
            ).rejects.toThrow(UnprocessableEntityError);
        });

        test("agregar disponibilidad a un medico que no existe", async () => {
            medicoService.obtenerEntidadMedicoPorId.mockRejectedValue(
                new NotFoundError("Médico no encontrado"),
            );

            await expect(
                service.agregarDisponibilidad("id-inexistente", disponibilidadValida),
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("reemplazarDisponibilidades", () => {
        test("reemplaza todas las disponibilidades correctamente", async () => {
            await service.agregarDisponibilidad("id-123", disponibilidadValida);

            const resultado = await service.reemplazarDisponibilidades("id-123", [
                { diaSemana: "MARTES", horaDesde: "08:00", horaHasta: "12:00", sede: SEDE },
                { diaSemana: "JUEVES", horaDesde: "10:00", horaHasta: "14:00", sede: SEDE },
            ]);

            expect(resultado).toHaveLength(2);
            expect(resultado[0].diaSemana).toBe("MARTES");
            expect(resultado[1].diaSemana).toBe("JUEVES");
            expect(turnoService.regenerarTurnosPorCambioDisponibilidadAsync).toHaveBeenCalledWith(
                "id-123",
            );
        });

        test("reemplaza con lista vacia y deja sin disponibilidades", async () => {
            await service.agregarDisponibilidad("id-123", disponibilidadValida);

            const resultado = await service.reemplazarDisponibilidades("id-123", []);

            expect(resultado).toEqual([]);
        });

        test("reemplaza con disponibilidad invalida", async () => {
            await expect(
                service.reemplazarDisponibilidades("id-123", [
                    { diaSemana: "FUNESDAY", horaDesde: "09:00", horaHasta: "13:00", sede: SEDE },
                ]),
            ).rejects.toThrow(BadRequestError);
        });

        test("medico inexistente", async () => {
            medicoService.obtenerEntidadMedicoPorId.mockRejectedValue(
                new NotFoundError("Médico no encontrado"),
            );

            await expect(
                service.reemplazarDisponibilidades("id-inexistente", []),
            ).rejects.toThrow(NotFoundError);
        });
    });
});
