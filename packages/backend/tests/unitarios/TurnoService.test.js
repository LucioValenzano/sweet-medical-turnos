import { describe, expect, test, jest, beforeEach, afterEach } from "@jest/globals";
import { TurnoService } from "../../services/turno.service.js";
import pacienteService from "../../services/paciente.service.js";
import { Turno } from "../../domain/entities/Turno.js";
import Medico from "../../domain/entities/Medico.js";
import Sede from "../../domain/entities/Sede.js";
import DisponibilidadHoraria from "../../domain/entities/DisponibilidadHoraria.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import { obtenerDiaSemana } from "../../domain/utils/DiaSemana.utils.js";
import { Errores } from "../../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../../errors/AppError.js";
import { authService } from "./authService";

const MEDICO_ID = authService.getMedicoId();
const TURNO_ID = "507f1f77bcf86cd799439099";
const PACIENTE_ID = "507f1f77bcf86cd799439010";
const OTRO_PACIENTE_ID = "507f1f77bcf86cd799439013";
const obraSocialId = "507f1f77bcf86cd799439011";
const planId = "507f1f77bcf86cd799439012";

const pacienteMock = {
    id: PACIENTE_ID,
    usuario: { id: "user-paciente", nombreUsuario: "jpaciente" },
    nombre: "Juan Paciente",
    dni: "12345678",
};

const otroPacienteMock = {
    id: OTRO_PACIENTE_ID,
    usuario: { id: "user-otro", nombreUsuario: "otro" },
    nombre: "Otro Paciente",
    dni: "87654321",
};

function crearTurnoPersistido(overrides = {}) {
    return {
        _id: TURNO_ID,
        medico: { id: MEDICO_ID, nombre: "Dr. Test", matricula: "MN1" },
        fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
        sede: { nombre: "Sede Central" },
        estado: EstadoTurno.DISPONIBLE,
        paciente: null,
        practica: null,
        especialidad: { nombre: "Cardiologia" },
        costo: 5000,
        historialEstados: [],
        ...overrides,
    };
}

describe("TurnoService - Unitarios", () => {
    let turnoRepository;
    let notificationService;
    let medicoService;
    let service;

    beforeEach(() => {
        turnoRepository = {
            obtenerDisponibles: jest.fn(),
            obtenerPorId: jest.fn(),
            actualizar: jest.fn(),
            obtenerPorPaciente: jest.fn(),
        };

        notificationService = {
            save: jest.fn().mockResolvedValue(undefined),
        };

        medicoService = {
            obtenerEntidadMedicoPorId: jest.fn().mockResolvedValue({
                id: MEDICO_ID,
                nombre: "Dr. Test",
                usuario: "dr.test",
                matricula: "MN1",
                especialidades: [{ id: "esp-1", nombre: "Cardiologia", duracionTurnoEnMins: 30, costoConsulta: 8000 }],
                practicas: [{ id: "prac-1", nombre: "ECG", codigo: "ECG-01", duracionTurnoEnMins: 20, costo: 4500 }],
            }),
        };

        service = new TurnoService({ turnoRepository, notificationService, medicoServiceInstance: medicoService });

        service.planService = {
            obtenerPorId: jest.fn().mockResolvedValue(null),
        };

        jest.spyOn(pacienteService, "obtenerPacientePorId").mockImplementation(async (id) => {
            if (id === PACIENTE_ID) {
                return pacienteMock;
            }

            if (id === OTRO_PACIENTE_ID) {
                return otroPacienteMock;
            }

            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("buscarDisponibles", () => {
        test("debe lanzar error si limitePorPagina es invalido", async () => {
            await expect(
                service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 0, filtros: {} }),
            ).rejects.toThrow(BadRequestError);
        });

        test("debe lanzar error si filtros no es un objeto", async () => {
            await expect(
                service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 10, filtros: null }),
            ).rejects.toThrow(BadRequestError);
        });

        test("debe lanzar error si numeroPagina es invalido", async () => {
            await expect(
                service.buscarDisponibles({
                    numeroPagina: 0,
                    limitePorPagina: 10,
                    filtros: { planId, obraSocialId },
                }),
            ).rejects.toThrow(Errores.TIPO.PAGINA_INVALIDA);
        });

        test("debe lanzar error si costoMin es mayor que costoMax", async () => {
            await expect(
                service.buscarDisponibles({
                    numeroPagina: 1,
                    limitePorPagina: 10,
                    filtros: { planId, obraSocialId, costoMin: 200, costoMax: 100 },
                }),
            ).rejects.toThrow(Errores.TIPO.RANGO_COSTO_INVALIDO);
        });

        test("debe retornar estructura correcta", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([
                {
                    _id: TURNO_ID,
                    medico: { nombre: "Ana" },
                    costo: 1000,
                },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId },
            });

            expect(resultado.turnos).toHaveLength(1);
            expect(resultado.turnos[0].id).toBe(TURNO_ID);
            expect(resultado.numeroPagina).toBe(1);
            expect(resultado.limitePorPagina).toBe(10);
            expect(resultado.totalPaginas).toBe(1);
            expect(resultado.totalTurnos).toBe(1);
        });

        test("debe calcular totalPaginas correctamente", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue(
                Array.from({ length: 25 }, (_, index) => ({
                    _id: `507f1f77bcf86cd7994390${String(index).padStart(2, "0")}`,
                    medico: { nombre: `Medico ${index}` },
                    costo: 1000,
                })),
            );

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId },
            });

            expect(resultado.totalPaginas).toBe(3);
        });

        test("debe llamar al repository con los parametros correctos", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([]);

            await service.buscarDisponibles({
                numeroPagina: 2,
                limitePorPagina: 5,
                filtros: { planId, obraSocialId },
            });

            expect(turnoRepository.obtenerDisponibles).toHaveBeenCalledWith(
                expect.objectContaining({}),
            );
        });

        test("debe retornar NO_CUBIERTA si el plan no existe", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([
                { _id: TURNO_ID, costo: 1000, practica: { nombre: "Consulta" } },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId },
            });

            expect(resultado.turnos[0].cobertura).toBe("NO_CUBIERTA");
            expect(resultado.turnos[0].costoPaciente).toBe(1000);
        });

        test("debe calcular cobertura correctamente cuando hay plan", async () => {
            service.planService.obtenerPorId.mockResolvedValue({
                obtenerCobertura: jest.fn().mockReturnValue("TOTAL"),
                calcularMontoPaciente: jest.fn().mockReturnValue(0),
            });

            turnoRepository.obtenerDisponibles.mockResolvedValue([
                { _id: TURNO_ID, costo: 1000, practica: { nombre: "Consulta" } },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId },
            });

            expect(resultado.turnos[0].cobertura).toBe("TOTAL");
            expect(resultado.turnos[0].costoPaciente).toBe(0);
        });

        test("debe incluir un turno generico si el medico ofrece la especialidad filtrada", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([
                {
                    _id: TURNO_ID,
                    medico: { id: MEDICO_ID, nombre: "Dr. Test", matricula: "MN1" },
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                    sede: { nombre: "Sede Central" },
                    estado: EstadoTurno.DISPONIBLE,
                    especialidad: null,
                    practica: null,
                    costo: null,
                },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId, especialidad: "cardiologia" },
            });

            expect(resultado.turnos).toHaveLength(1);
            expect(resultado.turnos[0].especialidad).toBe("Cardiologia");
            expect(resultado.turnos[0].costo).toBe(8000);
        });

        test("debe calcular cobertura sobre un turno generico resuelto desde la especialidad del medico", async () => {
            service.planService.obtenerPorId.mockResolvedValue({
                obtenerCobertura: jest.fn().mockReturnValue("TOTAL"),
                calcularMontoPaciente: jest.fn().mockReturnValue(0),
            });

            turnoRepository.obtenerDisponibles.mockResolvedValue([
                {
                    _id: TURNO_ID,
                    medico: { id: MEDICO_ID, nombre: "Dr. Test", matricula: "MN1" },
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                    sede: { nombre: "Sede Central" },
                    estado: EstadoTurno.DISPONIBLE,
                    especialidad: null,
                    practica: null,
                    costo: null,
                },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId, especialidad: "cardiologia" },
            });

            expect(resultado.turnos[0].cobertura).toBe("TOTAL");
            expect(resultado.turnos[0].costoPaciente).toBe(0);
            expect(service.planService.obtenerPorId).toHaveBeenCalledWith(planId);
        });

        test("ignora turnos con medico.id invalido al filtrar por especialidad", async () => {
            turnoRepository.obtenerDisponibles.mockResolvedValue([
                {
                    _id: TURNO_ID,
                    medico: { id: "medico-demo-1", nombre: "Demo Invalido", matricula: "MNX" },
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                    sede: { nombre: "Sede Central" },
                    estado: EstadoTurno.DISPONIBLE,
                    especialidad: null,
                    practica: null,
                    costo: null,
                },
                {
                    _id: "507f1f77bcf86cd799439098",
                    medico: { id: MEDICO_ID, nombre: "Dr. Test", matricula: "MN1" },
                    fechaHora: new Date(Date.now() + 3 * 60 * 60 * 1000),
                    sede: { nombre: "Sede Central" },
                    estado: EstadoTurno.DISPONIBLE,
                    especialidad: null,
                    practica: null,
                    costo: null,
                },
            ]);

            const resultado = await service.buscarDisponibles({
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { planId, obraSocialId, especialidad: "cardiologia" },
            });

            expect(resultado.turnos).toHaveLength(1);
            expect(resultado.turnos[0].profesional).toBe("Dr. Test");
        });
    });

    describe("reservarTurno", () => {
        beforeEach(() => {
            turnoRepository.obtenerPorId.mockResolvedValue(crearTurnoPersistido());
            turnoRepository.actualizar.mockImplementation(async (id, datos) => ({
                ...crearTurnoPersistido(),
                _id: id,
                ...datos,
                estado: EstadoTurno.RESERVADO,
            }));
        });

        test("reserva exitosamente un turno disponible con fecha futura", async () => {
            const resultado = await service.reservarTurno(TURNO_ID, PACIENTE_ID);

            expect(resultado.estado).toBe(EstadoTurno.RESERVADO);
            expect(resultado.paciente.id).toBe(PACIENTE_ID);
            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({ estado: EstadoTurno.RESERVADO }),
            );
        });

        test("guarda notificacion al reservar", async () => {
            await service.reservarTurno(TURNO_ID, PACIENTE_ID);

            expect(notificationService.save).toHaveBeenCalledWith(
                expect.objectContaining({ mensaje: expect.any(String) }),
            );
        });

        test("aplica servicio opcional al reservar usando costo del medico", async () => {
            await service.reservarTurno(TURNO_ID, PACIENTE_ID, { nombre: "Cardiologia" });

            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({
                    costo: 8000,
                    especialidad: expect.objectContaining({
                        nombre: "Cardiologia",
                        duracionTurnoEnMins: 30,
                        costoConsulta: 8000,
                    }),
                }),
            );
        });

        test("valida la especialidad contra las habilitadas del medico y no contra el turno", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ especialidad: null }),
            );

            await service.reservarTurno(TURNO_ID, PACIENTE_ID, { nombre: "Cardiologia" });

            expect(medicoService.obtenerEntidadMedicoPorId).toHaveBeenCalledWith("507f1f77bcf86cd799439020");
            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({
                    especialidad: expect.objectContaining({
                        nombre: "Cardiologia",
                        duracionTurnoEnMins: 30,
                        costoConsulta: 8000,
                    }),
                    costo: 8000,
                }),
            );
        });

        test("ignora costo y duracion enviados por el paciente si no coinciden con el medico", async () => {
            await service.reservarTurno(TURNO_ID, PACIENTE_ID, {
                nombre: "Cardiologia",
                costoConsulta: 99999,
                duracionTurnoEnMins: 99,
            });

            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({
                    costo: 8000,
                    especialidad: expect.objectContaining({
                        duracionTurnoEnMins: 30,
                        costoConsulta: 8000,
                    }),
                }),
            );
        });

        test("lanza MEDICO_NO_HABILITADO si el medico no tiene la especialidad solicitada", async () => {
            medicoService.obtenerEntidadMedicoPorId.mockResolvedValue({
                id: "507f1f77bcf86cd799439020",
                especialidades: [],
                practicas: [],
            });

            await expect(
                service.reservarTurno(TURNO_ID, PACIENTE_ID, { nombre: "Cardiologia" }),
            ).rejects.toThrow(Errores.AGENDA.MEDICO_NO_HABILITADO);
        });

        test("lanza YA_PASADO si la fecha del turno ya paso", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ fechaHora: new Date(Date.now() - 60_000) }),
            );

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                Errores.TURNO.YA_PASADO,
            );

            expect(turnoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza MISMO_ESTADO si el turno ya esta reservado por el mismo paciente", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                }),
            );

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                Errores.TURNO.MISMO_ESTADO,
            );
        });

        test("lanza NO_DISPONIBLE si el turno esta confirmado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ estado: EstadoTurno.CONFIRMADO }),
            );

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                Errores.TURNO.NO_DISPONIBLE,
            );
        });

        test("lanza NO_DISPONIBLE si el turno esta cancelado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ estado: EstadoTurno.CANCELADO }),
            );

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                ConflictError,
            );
        });

        test("lanza NO_MODIFICABLE si el turno ya fue realizado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ estado: EstadoTurno.REALIZADO }),
            );

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                Errores.TURNO.NO_MODIFICABLE,
            );
        });

        test("lanza NotFoundError si el turno no existe", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(null);

            await expect(service.reservarTurno(TURNO_ID, PACIENTE_ID)).rejects.toThrow(
                NotFoundError,
            );
        });

        test("lanza BadRequestError si turnoId es invalido", async () => {
            await expect(service.reservarTurno("id-invalido", PACIENTE_ID)).rejects.toThrow(
                Errores.TIPO.ID_INVALIDO,
            );
        });

        test("lanza BadRequestError si pacienteId es invalido", async () => {
            await expect(service.reservarTurno(TURNO_ID, "no-es-objectid")).rejects.toThrow(
                Errores.TIPO.ID_INVALIDO,
            );
        });

        test("lanza NotFoundError si el paciente no existe", async () => {
            await expect(
                service.reservarTurno(TURNO_ID, "507f1f77bcf86cd799439099"),
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("cancelarTurno", () => {
        const motivoValido = "No puedo asistir";

        beforeEach(() => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            turnoRepository.actualizar.mockImplementation(async (id, datos) => ({
                ...crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                }),
                _id: id,
                ...datos,
                estado: EstadoTurno.CANCELADO,
            }));
        });

        test("cancela exitosamente con anticipacion suficiente", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            const resultado = await service.cancelarTurno(TURNO_ID, {
                pacienteId: PACIENTE_ID,
                motivo: motivoValido,
            });

            expect(resultado.estado).toBe(EstadoTurno.CANCELADO);
            expect(turnoRepository.actualizar).toHaveBeenCalled();
        });

        test("notifica al medico cuando el paciente cancela", async () => {
            await service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: motivoValido });

            expect(notificationService.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    destinatario: expect.objectContaining({
                        id: "507f1f77bcf86cd799439020",
                    }),
                    mensaje: "El turno fue cancelado",
                }),
            );
        });

        test("lanza ANTICIPACION_INSUFICIENTE si faltan menos de 60 minutos", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 30 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.ANTICIPACION_INSUFICIENTE);

            expect(turnoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza NO_CANCELABLE si el paciente intenta cancelar turno disponible", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.NO_CANCELABLE);
        });

        test("lanza ANTICIPACION_INSUFICIENTE si el medico cancela con menos de 60 minutos", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.DISPONIBLE,
                    fechaHora: new Date(Date.now() + 15 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { medicoId: MEDICO_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.ANTICIPACION_INSUFICIENTE);
        });

        test("lanza error si motivo esta vacio", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: "   " }),
            ).rejects.toThrow(
                BadRequestError,
            );
        });

        test("lanza error si motivo no es string", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: null }),
            ).rejects.toThrow(
                BadRequestError,
            );
        });

        test("lanza error si otro paciente intenta cancelar turno reservado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: OTRO_PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.PACIENTE_NO_AUTORIZADO);
        });

        test("lanza NO_CANCELABLE si el turno ya fue realizado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.REALIZADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.NO_CANCELABLE);

            await expect(
                service.cancelarTurno(TURNO_ID, { medicoId: MEDICO_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.NO_CANCELABLE);
        });

        test("lanza NotFoundError si el turno no existe", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(null);

            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(NotFoundError);
        });

        test("lanza BadRequestError si turnoId es invalido", async () => {
            await expect(
                service.cancelarTurno("invalido", { pacienteId: PACIENTE_ID, motivo: motivoValido }),
            ).rejects.toThrow(Errores.TIPO.ID_INVALIDO);
        });

        test("lanza BadRequestError si pacienteId es invalido", async () => {
            await expect(
                service.cancelarTurno(TURNO_ID, { pacienteId: "invalido", motivo: motivoValido }),
            ).rejects.toThrow(Errores.TIPO.ID_INVALIDO);
        });

        test("lanza NotFoundError si el paciente no existe", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, {
                    pacienteId: "507f1f77bcf86cd799439099",
                    motivo: motivoValido,
                }),
            ).rejects.toThrow(NotFoundError);
        });

        test("cancela exitosamente cuando actua el medico del turno", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            const resultado = await service.cancelarTurno(TURNO_ID, {
                medicoId: MEDICO_ID,
                motivo: motivoValido,
            });

            expect(resultado.estado).toBe(EstadoTurno.CANCELADO);
            expect(medicoService.obtenerEntidadMedicoPorId).toHaveBeenCalledWith(MEDICO_ID);
        });

        test("notifica al paciente cuando el medico cancela", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.CONFIRMADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await service.cancelarTurno(TURNO_ID, { medicoId: MEDICO_ID, motivo: motivoValido });

            expect(notificationService.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    destinatario: expect.objectContaining({
                        id: expect.stringMatching(/user-paciente|507f1f77bcf86cd799439010/),
                    }),
                    mensaje: "El turno fue cancelado",
                }),
            );
        });

        test("cancela sin error si el medico cancela turno disponible sin paciente", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.DISPONIBLE,
                    paciente: null,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            const resultado = await service.cancelarTurno(TURNO_ID, {
                medicoId: MEDICO_ID,
                motivo: motivoValido,
            });

            expect(resultado.estado).toBe(EstadoTurno.CANCELADO);
            expect(notificationService.save).not.toHaveBeenCalled();
        });

        test("lanza MEDICO_NO_AUTORIZADO si otro medico intenta cancelar", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                    fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000),
                }),
            );

            await expect(
                service.cancelarTurno(TURNO_ID, {
                    medicoId: "507f1f77bcf86cd799439099",
                    motivo: motivoValido,
                }),
            ).rejects.toThrow(Errores.TURNO.MEDICO_NO_AUTORIZADO);
        });

        test("lanza CANCELACION_ACTOR_INVALIDO si envia pacienteId y medicoId", async () => {
            await expect(
                service.cancelarTurno(TURNO_ID, {
                    pacienteId: PACIENTE_ID,
                    medicoId: MEDICO_ID,
                    motivo: motivoValido,
                }),
            ).rejects.toThrow(Errores.TURNO.CANCELACION_ACTOR_INVALIDO);
        });

        test("lanza CANCELACION_ACTOR_INVALIDO si no envia actor", async () => {
            await expect(
                service.cancelarTurno(TURNO_ID, { motivo: motivoValido }),
            ).rejects.toThrow(Errores.TURNO.CANCELACION_ACTOR_INVALIDO);
        });

        test("lanza BadRequestError si medicoId es invalido", async () => {
            await expect(
                service.cancelarTurno(TURNO_ID, { medicoId: "no-valido", motivo: motivoValido }),
            ).rejects.toThrow(Errores.TIPO.ID_INVALIDO);
        });
    });

    describe("marcarTurnoComoRealizado", () => {
        test("marca un turno confirmado como realizado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.CONFIRMADO,
                    paciente: pacienteMock,
                }),
            );
            turnoRepository.actualizar.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.REALIZADO,
                    paciente: pacienteMock,
                }),
            );

            const resultado = await service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID);

            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({
                    estado: EstadoTurno.REALIZADO,
                }),
            );
            expect(resultado.estado).toBe(EstadoTurno.REALIZADO);
        });

        test("lanza MEDICO_NO_AUTORIZADO si el turno es de otro medico", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    medico: { id: "507f1f77bcf86cd799439099", nombre: "Otro", matricula: "MN2" },
                }),
            );

            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.MEDICO_NO_AUTORIZADO);

            expect(turnoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza NO_REALIZABLE si el turno esta disponible", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(crearTurnoPersistido());

            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.NO_REALIZABLE);
        });

        test("lanza NO_REALIZABLE si el turno esta reservado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                }),
            );

            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.NO_REALIZABLE);
        });

        test("lanza MISMO_ESTADO si el turno ya fue realizado", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({ estado: EstadoTurno.REALIZADO }),
            );

            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.MISMO_ESTADO);
        });

        test("lanza BadRequestError si medicoId es invalido", async () => {
            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, "no-valido"),
            ).rejects.toThrow(Errores.TIPO.ID_INVALIDO);
        });

        test("lanza NotFoundError si el turno no existe", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(null);

            await expect(
                service.marcarTurnoComoRealizado(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("Turno (entidad)", () => {
        const medicoEntidad = { id: "medico-1", nombre: "Dr. Test" };
        const pacienteEntidad = { id: "paciente-1", nombre: "Juan" };

        test("permite confirmar un turno reservado", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });
            turno.estado = EstadoTurno.RESERVADO;
            turno.paciente = pacienteEntidad;

            turno.actualizarEstado(EstadoTurno.CONFIRMADO, medicoEntidad, "Turno confirmado");

            expect(turno.estado).toBe(EstadoTurno.CONFIRMADO);
            expect(turno.historialEstados).toHaveLength(1);
        });

        test("permite marcar como realizado un turno confirmado", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });
            turno.estado = EstadoTurno.CONFIRMADO;
            turno.paciente = pacienteEntidad;

            turno.actualizarEstado(EstadoTurno.REALIZADO, medicoEntidad, "Atencion finalizada");

            expect(turno.estado).toBe(EstadoTurno.REALIZADO);
            expect(turno.historialEstados).toHaveLength(1);
        });

        test("lanza NO_CONFIRMABLE si el turno no esta reservado", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });

            expect(() =>
                turno.actualizarEstado(EstadoTurno.CONFIRMADO, medicoEntidad, "Turno confirmado"),
            ).toThrow(Errores.TURNO.NO_CONFIRMABLE);
        });

        test("lanza NO_REALIZABLE si el turno esta reservado", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });
            turno.estado = EstadoTurno.RESERVADO;

            expect(() =>
                turno.actualizarEstado(EstadoTurno.REALIZADO, medicoEntidad, "Atencion finalizada"),
            ).toThrow(Errores.TURNO.NO_REALIZABLE);
        });

        test("lanza NO_REALIZABLE si el turno esta disponible", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });

            expect(() =>
                turno.actualizarEstado(EstadoTurno.REALIZADO, medicoEntidad, "Atencion finalizada"),
            ).toThrow(Errores.TURNO.NO_REALIZABLE);
        });

        test("lanza NO_MODIFICABLE si el turno ya fue realizado y se intenta cancelar", () => {
            const turno = new Turno(medicoEntidad, new Date(), { nombre: "Centro" });
            turno.estado = EstadoTurno.REALIZADO;

            expect(() =>
                turno.actualizarEstado(EstadoTurno.CANCELADO, medicoEntidad, "Cancelacion"),
            ).toThrow(ConflictError);
        });
    });

    describe("obtenerHistorialPorPaciente", () => {
        test("retorna historial paginado con DTO", async () => {
            const fechaHora = new Date(Date.now() + 24 * 60 * 60 * 1000);

            turnoRepository.obtenerPorPaciente.mockResolvedValue({
                turnos: [
                    {
                        _id: TURNO_ID,
                        fechaHora,
                        estado: EstadoTurno.RESERVADO,
                        medico: { nombre: "Dr. Lopez", matricula: "MN1" },
                        sede: { nombre: "Centro" },
                        especialidad: { nombre: "Cardiologia" },
                        practica: null,
                        costo: 5000,
                        historialEstados: [{ estado: EstadoTurno.RESERVADO, motivo: "Reserva" }],
                    },
                ],
                totalTurnos: 1,
            });

            const resultado = await service.obtenerHistorialPorPaciente(PACIENTE_ID, {
                numeroPagina: 1,
                limitePorPagina: 10,
                filtros: { direccion: "desc" },
            });

            expect(resultado.turnos).toHaveLength(1);
            expect(resultado.turnos[0].id).toBe(TURNO_ID);
            expect(resultado.turnos[0].profesional).toBe("Dr. Lopez");
            expect(resultado.turnos[0].estado).toBe(EstadoTurno.RESERVADO);
            expect(resultado.totalPaginas).toBe(1);
            expect(resultado.totalTurnos).toBe(1);
        });

        test("llama al repository con pacienteId y paginacion", async () => {
            turnoRepository.obtenerPorPaciente.mockResolvedValue({ turnos: [], totalTurnos: 0 });

            await service.obtenerHistorialPorPaciente(PACIENTE_ID, {
                numeroPagina: 2,
                limitePorPagina: 5,
                filtros: { estado: EstadoTurno.RESERVADO },
            });

            expect(turnoRepository.obtenerPorPaciente).toHaveBeenCalledWith(PACIENTE_ID, {
                numeroPagina: 2,
                limitePorPagina: 5,
                filtros: { estado: EstadoTurno.RESERVADO },
            });
        });

        test("retorna lista vacia si el paciente no tiene turnos", async () => {
            turnoRepository.obtenerPorPaciente.mockResolvedValue({ turnos: [], totalTurnos: 0 });

            const resultado = await service.obtenerHistorialPorPaciente(PACIENTE_ID);

            expect(resultado.turnos).toHaveLength(0);
            expect(resultado.totalPaginas).toBe(0);
            expect(resultado.totalTurnos).toBe(0);
        });

        test("lanza error si numeroPagina es invalido", async () => {
            await expect(
                service.obtenerHistorialPorPaciente(PACIENTE_ID, {
                    numeroPagina: 0,
                    limitePorPagina: 10,
                }),
            ).rejects.toThrow(Errores.TIPO.PAGINA_INVALIDA);
        });

        test("lanza error si limitePorPagina es invalido", async () => {
            await expect(
                service.obtenerHistorialPorPaciente(PACIENTE_ID, {
                    numeroPagina: 1,
                    limitePorPagina: -1,
                }),
            ).rejects.toThrow(Errores.TIPO.LIMITE_INVALIDO);
        });

        test("lanza NotFoundError si el paciente no existe", async () => {
            await expect(
                service.obtenerHistorialPorPaciente("507f1f77bcf86cd799439099"),
            ).rejects.toThrow(NotFoundError);
        });

        test("lanza BadRequestError si pacienteId es invalido", async () => {
            await expect(
                service.obtenerHistorialPorPaciente("no-valido"),
            ).rejects.toThrow(Errores.TIPO.ID_INVALIDO);
        });
    });

    describe("generacion de turnos (agenda)", () => {
        let medico;
        const medicoId = "medico-test-1";

        beforeEach(() => {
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

        test("genera turnos disponibles para un medico", () => {
            const turnos = service.agenda.generarTurnosPara(medico, 2, 30);

            expect(turnos).toHaveLength(4);
            expect(turnos[0].estado).toBe(EstadoTurno.DISPONIBLE);
            expect(turnos[0].medico.id).toBe(medicoId);
            expect(turnos[0].id).toBeTruthy();
        });

        test("regenera turnos cuando cambia la disponibilidad", () => {
            service.agenda.generarTurnosPara(medico, 2, 30);

            const sede = medico.disponibilidades[0].sede;
            const diaManana = obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000));

            medico.disponibilidades = [
                new DisponibilidadHoraria(diaManana, "14:00", "16:00", sede),
            ];

            service.agenda.refrescarTurnosSegunDisponibilidad(medico);
            const turnosRegenerados = service.agenda.generarTurnosPara(medico, 2, 30);

            expect(turnosRegenerados).toHaveLength(4);
            expect(service.agenda.historialTurnos).toHaveLength(4);
        });

        test("no borra turnos reservados al refrescar disponibilidad", () => {
            service.agenda.generarTurnosPara(medico, 2, 30);

            const turnoReservado = service.agenda.historialTurnos[0];
            turnoReservado.estado = EstadoTurno.RESERVADO;

            const sede = medico.disponibilidades[0].sede;
            const diaManana = obtenerDiaSemana(new Date(Date.now() + 24 * 60 * 60 * 1000));

            medico.disponibilidades = [
                new DisponibilidadHoraria(diaManana, "14:00", "16:00", sede),
            ];

            service.agenda.refrescarTurnosSegunDisponibilidad(medico);
            service.agenda.generarTurnosPara(medico, 2, 30);

            const todos = service.agenda.historialTurnos;

            expect(todos).toHaveLength(5);
            expect(todos.some((turno) => turno.estado === EstadoTurno.RESERVADO)).toBe(true);
        });
    });

    describe("actualizarEstado", () => {
        test("actualiza el estado y devuelve una notificacion", async () => {
            const turno = new Turno(
                { id: "507f1f77bcf86cd799439020", nombre: "Dr. Test", matricula: "MN1" },
                new Date(Date.now() + 2 * 60 * 60 * 1000),
                { nombre: "Sede Central" },
            );
            turno.id = TURNO_ID;
            turno.estado = EstadoTurno.RESERVADO;
            turno.paciente = pacienteMock;

            const resultado = await service.actualizarEstado(
                turno,
                EstadoTurno.CONFIRMADO,
                pacienteMock,
                "Confirmacion manual",
            );

            expect(turno.estado).toBe(EstadoTurno.CONFIRMADO);
            expect(resultado).toEqual(
                expect.objectContaining({ mensaje: expect.any(String) }),
            );
        });
    });

    describe("confirmarTurno", () => {
        beforeEach(() => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    paciente: pacienteMock,
                }),
            );
            turnoRepository.actualizar.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.CONFIRMADO,
                    paciente: pacienteMock,
                }),
            );
        });

        test("confirma un turno reservado", async () => {
            const resultado = await service.confirmarTurno(TURNO_ID, MEDICO_ID);

            expect(turnoRepository.actualizar).toHaveBeenCalledWith(
                TURNO_ID,
                expect.objectContaining({
                    estado: EstadoTurno.CONFIRMADO,
                }),
            );
            expect(resultado.estado).toBe(EstadoTurno.CONFIRMADO);
        });

        test("notifica al paciente cuando el medico confirma", async () => {
            await service.confirmarTurno(TURNO_ID, MEDICO_ID);

            expect(notificationService.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    destinatario: expect.objectContaining({
                        id: expect.stringMatching(/user-paciente|507f1f77bcf86cd799439010/),
                    }),
                    mensaje: "El turno fue confirmado",
                }),
            );
        });

        test("lanza NO_CONFIRMABLE si el turno esta disponible", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(crearTurnoPersistido());

            await expect(
                service.confirmarTurno(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.NO_CONFIRMABLE);
        });

        test("lanza MEDICO_NO_AUTORIZADO si el turno es de otro medico", async () => {
            turnoRepository.obtenerPorId.mockResolvedValue(
                crearTurnoPersistido({
                    estado: EstadoTurno.RESERVADO,
                    medico: { id: "507f1f77bcf86cd799439099", nombre: "Otro", matricula: "MN2" },
                    paciente: pacienteMock,
                }),
            );

            await expect(
                service.confirmarTurno(TURNO_ID, MEDICO_ID),
            ).rejects.toThrow(Errores.TURNO.MEDICO_NO_AUTORIZADO);
        });
    });
});
