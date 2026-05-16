import { describe, expect, test, jest, beforeEach } from "@jest/globals";
import { TurnoService } from "../../services/turno.service.js";
import medicoService from "../../services/medico.service.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import { obtenerDiaSemana } from "../../domain/utils/DiaSemana.utils.js";

describe("TurnoService - Unitarios", () => {
    let turnoRepository;
    let notificationService;
    let service;
    const obraSocialId = "507f1f77bcf86cd799439011";
    const planId = "507f1f77bcf86cd799439012";

    beforeEach(() => {
        turnoRepository = {
            obtenerPaginados: jest.fn(),
        };

        notificationService = {
            save: jest.fn(),
        };

        service = new TurnoService({ turnoRepository, notificationService });

        service.planService = {
            obtenerPorId: jest.fn().mockResolvedValue(null),
        };
    });

    test("debe lanzar error si limitePorPagina es invalido", async () => {
        await expect(
            service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 0, filtros: {} }),
        ).rejects.toThrow();
    });

    test("debe lanzar error si filtros no es un objeto", async () => {
        await expect(
            service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 10, filtros: null }),
        ).rejects.toThrow();
    });

    test("debe retornar estructura correcta", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [
                {
                    profesional: "Ana",
                    practica: "Consulta",
                    especialidad: "Clinica",
                    costo: 1000,
                },
            ],
            totalTurnos: 1,
        });

        const resultado = await service.buscarDisponibles({
            numeroPagina: 1,
            limitePorPagina: 10,
            filtros: { planId, obraSocialId },
        });

        expect(resultado.turnos).toHaveLength(1);
        expect(resultado.numeroPagina).toBe(1);
        expect(resultado.limitePorPagina).toBe(10);
        expect(resultado.totalPaginas).toBe(1);
        expect(resultado.totalTurnos).toBe(1);
    });

    test("debe calcular totalPaginas correctamente", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [],
            totalTurnos: 25,
        });

        const resultado = await service.buscarDisponibles({
            numeroPagina: 1,
            limitePorPagina: 10,
            filtros: { planId, obraSocialId },
        });

        expect(resultado.totalPaginas).toBe(3);
    });

    test("debe llamar al repository con los parametros correctos", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [],
            totalTurnos: 0,
        });

        await service.buscarDisponibles({
            numeroPagina: 2,
            limitePorPagina: 5,
            filtros: { planId, obraSocialId },
        });

        expect(turnoRepository.obtenerPaginados).toHaveBeenCalledWith(
            2,
            5,
            expect.objectContaining({ planId }),
        );
    });

    test("debe retornar NO_CUBIERTA si el plan no existe", async () => {
        const turnoService = new TurnoService({
            turnoRepository: {},
            notificationService,
        });

        turnoService.planService = {
            obtenerPorId: jest.fn().mockResolvedValue(null),
        };

        const turnoMock = {
            costo: 1000,
            practica: "Consulta",
        };

        const resultado = await turnoService.calcularCoberturaDelTurno(turnoMock, { planId });

        expect(resultado.tipo).toBe("NO_CUBIERTA");
        expect(resultado.montoPaciente).toBe(1000);
    });

    test("debe calcular cobertura correctamente cuando hay plan", async () => {
        const turnoService = new TurnoService({
            turnoRepository: {},
            notificationService,
        });

        turnoService.planService = {
            obtenerPorId: jest.fn().mockResolvedValue({
                obtenerCobertura: jest.fn().mockReturnValue("TOTAL"),
                calcularMontoPaciente: jest.fn().mockReturnValue(0),
            }),
        };

        const turnoMock = {
            costo: 1000,
            practica: "Consulta",
        };

        const resultado = await turnoService.calcularCoberturaDelTurno(turnoMock, { planId });

        expect(resultado.tipo).toBe("TOTAL");
        expect(resultado.montoPaciente).toBe(0);
    });

    test("debe lanzar error si numeroPagina es invalido", () => {
        const turnoService = new TurnoService({
            turnoRepository: {},
            notificationService,
        });

        expect(() => {
            turnoService.validarPaginacion(0, 10);
        }).toThrow();
    });

    test("debe lanzar error si costoMin es mayor que costoMax", () => {
        const turnoService = new TurnoService({
            turnoRepository: {},
            notificationService,
        });

        expect(() => {
            turnoService.validarFiltros({
                obraSocialId,
                planId,
                costoMin: 200,
                costoMax: 100,
            });
        }).toThrow();
    });

    describe("TurnoService - Generacion de turnos", () => {
        let service;
        let medicoId;

        beforeEach(() => {
            service = new TurnoService({
                turnoRepository: {
                    obtenerPaginados: jest.fn(),
                },
                notificationService: {
                    save: jest.fn(),
                },
            });

            medicoService.medicos.clear();

            const medicoCreado = medicoService.crearMedico({
                usuario: { id: "medico-user-1", nombreUsuario: "drlopez" },
                matricula: "MN12345",
                nombre: "Dr. Lopez",
                especialidades: [
                    {
                        nombre: "Cardiologia",
                        duracionTurnoEnMins: 30,
                        costoConsulta: 5000,
                    },
                ],
                practicas: [],
                sedes: [
                    {
                        nombre: "Clinica Centro",
                        direccion: "Av. Siempre Viva 123",
                    },
                ],
            });

            medicoId = medicoCreado.id;

            const medicoEntidad = medicoService.obtenerEntidadMedicoPorId(medicoId);

            medicoEntidad.disponibilidades = [
                {
                    diaSemana: obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000)),
                    horaDesde: "08:00",
                    horaHasta: "10:00",
                },
            ];
        });

        test("debe generar turnos disponibles para un medico", () => {
            const turnos = service.generarTurnosDisponibles(medicoId, 2);

            expect(turnos).toHaveLength(4);
            expect(turnos[0].estado).toBe(EstadoTurno.DISPONIBLE);
            expect(turnos[0].medico.id).toBe(medicoId);
            expect(turnos[0].id).toBeTruthy();
        });

        test("debe listar turnos filtrando por medico", () => {
            service.generarTurnosDisponibles(medicoId, 2);

            const turnos = service.listarTurnos({ medicoId });

            expect(turnos).toHaveLength(4);
            expect(turnos.every((turno) => turno.medico.id === medicoId)).toBe(true);
        });

        test("debe regenerar turnos cuando cambia la disponibilidad", () => {
            service.generarTurnosDisponibles(medicoId, 2);

            const medicoEntidad = medicoService.obtenerEntidadMedicoPorId(medicoId);

            medicoEntidad.disponibilidades = [
                {
                    diaSemana: obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000)),
                    horaDesde: "14:00",
                    horaHasta: "16:00",
                },
            ];

            const turnosRegenerados = service.regenerarTurnosPorCambioDisponibilidad(
                medicoId,
                2,
            );

            expect(turnosRegenerados).toHaveLength(4);

            const todos = service.listarTurnos({ medicoId });

            expect(todos).toHaveLength(4);
        });

        test("no debe borrar turnos reservados al regenerar disponibilidad", () => {
            service.generarTurnosDisponibles(medicoId, 2);

            const turnoReservado = service.agenda.historialTurnos[0];
            turnoReservado.estado = EstadoTurno.RESERVADO;

            const medicoEntidad = medicoService.obtenerEntidadMedicoPorId(medicoId);

            medicoEntidad.disponibilidades = [
                {
                    diaSemana: obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000)),
                    horaDesde: "14:00",
                    horaHasta: "16:00",
                },
            ];

            service.regenerarTurnosPorCambioDisponibilidad(medicoId, 2);

            const todos = service.listarTurnos({ medicoId });

            expect(todos).toHaveLength(5);
            expect(todos.some((turno) => turno.estado === EstadoTurno.RESERVADO)).toBe(true);
        });

        test("debe actualizar el estado y guardar una notificacion", async () => {
            service.generarTurnosDisponibles(medicoId, 2);

            const turno = service.agenda.historialTurnos[0];
            const medicoEntidad = medicoService.obtenerEntidadMedicoPorId(medicoId);
            turno.paciente = {
                id: "paciente-1",
                usuario: { id: "paciente-user-1", nombreUsuario: "paciente1" },
                nombre: "Paciente Uno",
            };

            const resultado = await service.actualizarEstado(
                turno.id,
                EstadoTurno.CONFIRMADO,
                medicoEntidad.usuario,
                "Confirmacion manual",
            );

            expect(resultado.estado).toBe(EstadoTurno.CONFIRMADO);
            expect(service.notificationService.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    destinatario: expect.objectContaining({
                        id: "paciente-user-1",
                    }),
                    mensaje: expect.any(String),
                }),
            );
        });
    });
});
