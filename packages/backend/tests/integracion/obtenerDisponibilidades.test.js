import request from "supertest";
import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { buildTurnoTestApp } from "./utils/buildTurnoApp.js";

describe("GET /v1/turnos/disponibles", () => {
    let app;
    let turnoRepository;

    const obraSocialId = "507f1f77bcf86cd799439011";
    const planId = "507f1f77bcf86cd799439012";

    beforeEach(() => {
        turnoRepository = {
            obtenerDisponibles: jest.fn(),
        };

        app = buildTurnoTestApp(turnoRepository);
    });

    test("retorna 200 y la lista paginada de turnos disponibles cuando los parametros son validos", async () => {
        turnoRepository.obtenerDisponibles.mockResolvedValue([
            {
                _id: "507f1f77bcf86cd799439099",
                medico: { id: "507f1f77bcf86cd799439020", nombre: "Ana Garcia", matricula: "MN123" },
                especialidad: { nombre: "clinica medica" },
                practica: null,
                fechaHora: new Date("2026-01-01T10:00:00.000Z"),
                sede: { nombre: "Centro" },
                estado: "DISPONIBLE",
                costo: 1000,
                historialEstados: [],
            },
        ]);

        const response = await request(app).get(
            `/v1/turnos/disponibles?obraSocialId=${obraSocialId}&planId=${planId}`,
        );

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data).toHaveLength(1);
        expect(response.body.paginacion).toEqual({
            numeroPagina: 1,
            limitePorPagina: 10,
            totalPaginas: 1,
            totalTurnos: 1,
        });
        expect(turnoRepository.obtenerDisponibles).toHaveBeenCalledWith({
            medicoId: undefined,
            medicoNombre: undefined,
            sede: undefined,
            fechaHoraDesde: undefined,
            fechaHoraHasta: undefined,
        });
    });

    test("retorna 400 si obraSocialId es invalido y no consulta el repository", async () => {
        const response = await request(app).get(`/v1/turnos/disponibles?obraSocialId=abc&planId=${planId}`);

        expect(response.status).toBe(400);
        expect(response.body.status).toBe("fail");
        expect(turnoRepository.obtenerDisponibles).not.toHaveBeenCalled();
    });
});
