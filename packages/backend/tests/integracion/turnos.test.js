import request from "supertest";
import { describe, expect, jest, test, beforeEach } from "@jest/globals";
import { buildTestApp } from "./utils/buildApp.js";

describe("Turnos API - Integracion", () => {
    let app;
    let turnoRepository;
    const obraSocialId = "507f1f77bcf86cd799439011";
    const planId = "507f1f77bcf86cd799439012";

    beforeEach(() => {
        turnoRepository = {
            obtenerDisponibles: jest.fn(),
        };

        app = buildTestApp(turnoRepository);
    });

    describe("GET /v1/turnos/disponibles", () => {
        test("debe retornar 400 si faltan parametros obligatorios", async () => {
            const response = await request(app).get("/v1/turnos/disponibles");

            expect(response.status).toBe(400);
            expect(response.body.status).toBe("fail");
        });

        test("debe retornar 400 si obraSocialId es invalido", async () => {
            const response = await request(app).get(`/v1/turnos/disponibles?obraSocialId=abc&planId=${planId}`);

            expect(response.status).toBe(400);
            expect(turnoRepository.obtenerDisponibles).not.toHaveBeenCalled();
        });

        test("debe retornar 400 si costoMin > costoMax", async () => {
            const response = await request(app).get(`/v1/turnos/disponibles?obraSocialId=${obraSocialId}&planId=${planId}&costoMin=100&costoMax=50`);

            expect(response.status).toBe(400);
        });

        test("debe retornar 200 con turnos disponibles", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([
                {
                    _id: "507f1f77bcf86cd799439099",
                    medico: { id: "507f1f77bcf86cd799439020", nombre: "Ana Garcia" },
                    especialidad: { nombre: "Clinica medica" },
                    practica: null,
                    fechaHora: "2026-01-01T10:00:00.000Z",
                    sede: { nombre: "Centro" },
                    estado: "DISPONIBLE",
                    costo: 1000,
                },
            ]);

            const response = await request(app).get(`/v1/turnos/disponibles?obraSocialId=${obraSocialId}&planId=${planId}`);

            expect(response.status).toBe(200);
            expect(response.body.status).toBe("success");
            expect(response.body.data).toHaveLength(1);
        });

        test("debe pasar filtros al repository", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([]);

            const response = await request(app).get(`/v1/turnos/disponibles?obraSocialId=${obraSocialId}&planId=${planId}&costoMin=100`);

            expect(response.status).toBe(200);

            expect(turnoRepository.obtenerDisponibles).toHaveBeenCalledWith(
                expect.objectContaining({
                    fechaHoraDesde: undefined,
                    fechaHoraHasta: undefined,
                    medicoId: undefined,
                    medicoNombre: undefined,
                    sede: undefined,
                }),
            );
        });
    });

    describe("Rutas inexistentes", () => {
        test("debe retornar 404 si la ruta no existe", async () => {
            const response = await request(app).get("/ruta-inexistente");

            expect(response.status).toBe(404);
            expect(response.body.status).toBe("fail");
        });
    });
});
