import mongoose from "mongoose";
import Agenda from "../domain/services/Agenda.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";
import { Turno } from "../domain/entities/Turno.js";
import { TurnoDisponibleDTO } from "../dto/TurnoDisponibleDTO.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { TurnoRepository } from "../repository/turno.repository.js";
import medicoService from "./medico.service.js";
import { notificacionService } from "./notificacion.service.js";
import { PlanService } from "./plan.service.js";

export class TurnoService {
    constructor({
        turnoRepository = new TurnoRepository(),
        notificationService = notificacionService,
        planService = new PlanService(),
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.notificationService = notificationService;
        this.planService = planService;
        this.agenda = new Agenda();
    }

    async buscarDisponibles({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        numeroPagina = Number(numeroPagina);
        limitePorPagina = Number(limitePorPagina);

        this.#validarPaginacion(numeroPagina, limitePorPagina);
        this.#validarFiltros(filtros);

        const { turnos, totalTurnos } = await this.turnoRepository.obtenerPaginados(
            numeroPagina,
            limitePorPagina,
            filtros,
        );

        const turnosConCobertura = await Promise.all(
            turnos.map(async (turno) => {
                const cobertura = await this.#calcularCoberturaDelTurno(turno, filtros);

                return this.#toResponse({
                    ...turno,
                    cobertura: cobertura.tipo,
                    montoPaciente: cobertura.montoPaciente,
                });
            }),
        );

        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);

        return {
            turnos: turnosConCobertura,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos,
        };
    }

    async reservarTurno(turnoId, paciente, servicio = null) {
        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);
        const turno = this.#reconstruirTurno(turnoPersistido);

        if (paciente !== undefined) {
            turno.paciente = paciente;
        }

        if (servicio) {
            turno.practica = servicio.codigo ? servicio : null;
            turno.especialidad = servicio.codigo ? null : servicio;
            turno.costo = servicio.costo ?? servicio.costoConsulta ?? turno.costo;
        }

        const motivo = "Reserva de turno por parte del paciente";
        const notification = turno.actualizarEstado(EstadoTurno.RESERVADO, paciente, motivo);

        const actualizado = await this.turnoRepository.actualizar(turnoId, {
            paciente: turno.paciente,
            practica: turno.practica,
            especialidad: turno.especialidad,
            costo: turno.costo,
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) => this.#serializarCambioEstado(cambio)),
        });

        if (notification) {
            await this.notificationService.save(this.#mapearNotificacion(notification));
        }

        return this.#serializarDocumento(actualizado);
    }

    async cancelarTurno(turnoId, quien, motivo) {
        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);
        const turno = this.#reconstruirTurno(turnoPersistido);
        const notification = turno.actualizarEstado(EstadoTurno.CANCELADO, quien, motivo);

        const actualizado = await this.turnoRepository.actualizar(turnoId, {
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) => this.#serializarCambioEstado(cambio)),
        });

        if (notification) {
            await this.notificationService.save(this.#mapearNotificacion(notification));
        }

        return this.#serializarDocumento(actualizado);
    }

    async actualizarEstado(turnoId, estado, quien, motivo) {
        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);
        const turno = this.#reconstruirTurno(turnoPersistido);
        const notification = turno.actualizarEstado(estado, quien, motivo);

        const actualizado = await this.turnoRepository.actualizar(turnoId, {
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) => this.#serializarCambioEstado(cambio)),
        });

        if (notification) {
            await this.notificationService.save(this.#mapearNotificacion(notification));
        }

        return this.#serializarDocumento(actualizado);
    }

    generarTurnosDisponiblesAsync(medicoId, cantidadDias = 30, duracion = 30) {
        setImmediate(async () => {
            try {
                await this.generarTurnosDisponibles(medicoId, cantidadDias, duracion);
            } catch (error) {
                console.error("Error generando turnos:", error.message);
            }
        });

        return {
            message: "La generacion de turnos fue iniciada correctamente",
            medicoId,
            cantidadDias,
            duracion,
        };
    }

    async generarTurnosDisponibles(medicoId, cantidadDias, duracion) {
        const medico = medicoService.obtenerEntidadMedicoPorId(medicoId);
        const turnos = this.agenda.generarTurnosPara(medico, cantidadDias, duracion);

        await this.turnoRepository.guardarMuchos(turnos);

        return turnos.map((turno) => this.#serializarTurno(turno));
    }

    regenerarTurnosPorCambioDisponibilidadAsync(medicoId, cantidadDias = 30, duracion = 30) {
        setImmediate(async () => {
            try {
                await this.regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias, duracion);
            } catch (error) {
                console.error("Error regenerando turnos:", error.message);
            }
        });

        return {
            message: "La regeneracion de turnos por cambio de disponibilidad fue iniciada correctamente",
            medicoId,
            cantidadDias,
            duracion,
        };
    }

    async regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias, duracion) {
        const medico = medicoService.obtenerEntidadMedicoPorId(medicoId);

        await this.turnoRepository.eliminarDisponiblesFuturosPorMedico(medicoId);
        this.agenda.refrescarTurnosSegunDisponibilidad(medico);

        return this.generarTurnosDisponibles(medicoId, cantidadDias, duracion);
    }

    #toResponse(turnoConCobertura) {
        return new TurnoDisponibleDTO(turnoConCobertura);
    }

    async #calcularCoberturaDelTurno(turno, filtros) {
        const plan = await this.planService.obtenerPorId(filtros.planId);

        if (!plan) {
            return {
                tipo: "NO_CUBIERTA",
                montoPaciente: turno.costo,
            };
        }

        if (turno.practica || turno.especialidad) {
            const coberturaNivel = plan.obtenerCobertura(turno.practica || turno.especialidad);
            const montoPaciente = plan.calcularMontoPaciente(turno);

            return {
                tipo: coberturaNivel ?? "NO_CUBIERTA",
                montoPaciente,
            };
        }

        return {
            tipo: "NO_CUBIERTA",
            montoPaciente: turno.costo,
        };
    }

    async #obtenerTurnoPersistidoPorId(turnoId) {
        this.#validarTurnoId(turnoId);

        const turno = await this.turnoRepository.obtenerPorId(turnoId);

        if (!turno) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return turno;
    }

    #reconstruirTurno(turnoPersistido) {
        const turno = new Turno(
            turnoPersistido.medico,
            new Date(turnoPersistido.fechaHora),
            turnoPersistido.sede,
        );

        turno.id = String(turnoPersistido._id);
        turno.paciente = turnoPersistido.paciente ?? null;
        turno.practica = turnoPersistido.practica ?? null;
        turno.especialidad = turnoPersistido.especialidad ?? null;
        turno.estado = turnoPersistido.estado;
        turno.costo = turnoPersistido.costo ?? null;
        turno.historialEstados = turnoPersistido.historialEstados ?? [];

        return turno;
    }

    #serializarCambioEstado(cambio) {
        return {
            fechaHoraIngreso: cambio.fechaHoraIngreso,
            estado: cambio.estado,
            usuario: cambio.usuario,
            motivo: cambio.motivo,
        };
    }

    #mapearNotificacion(notification) {
        return {
            destinatario: this.#mapearUsuarioNotificacion(notification.destinatario),
            remitente: this.#mapearUsuarioNotificacion(notification.remitente),
            mensaje: notification.mensaje,
            fechaHoraCreacion: notification.fechaHoraCreacion,
            fechaHoraLeida: notification.fechaHoraLeida,
            leida: notification.leida,
        };
    }

    #mapearUsuarioNotificacion(usuario) {
        const candidatos = [
            usuario?.usuario?.id,
            usuario?.id,
            usuario?.email,
            usuario?.nombreUsuario,
        ];
        const id = candidatos.find((valor) => typeof valor === "string" && valor.trim() !== "");
        const nombreUsuario = usuario?.nombreUsuario ?? usuario?.usuario?.nombreUsuario;

        if (!id) {
            throw new BadRequestError("No se pudo resolver el id del usuario de la notificacion");
        }

        return {
            id: String(id),
            nombreUsuario,
            email: usuario?.email,
        };
    }

    #serializarTurno(turno) {
        return {
            id: turno.id,
            medico: {
                id: turno.medico?.id,
                nombre: turno.medico?.nombre,
                matricula: turno.medico?.matricula,
            },
            paciente: turno.paciente,
            fechaHora: turno.fechaHora.toLocaleString("es-AR", {
                timeZone: "America/Argentina/Buenos_Aires",
            }),
            sede: turno.sede,
            practica: turno.practica,
            especialidad: turno.especialidad,
            estado: turno.estado,
            costo: turno.costo,
        };
    }

    #serializarDocumento(turno) {
        return {
            id: String(turno._id),
            medico: turno.medico,
            paciente: turno.paciente,
            fechaHora: turno.fechaHora,
            sede: turno.sede,
            practica: turno.practica,
            especialidad: turno.especialidad,
            estado: turno.estado,
            costo: turno.costo,
            historialEstados: turno.historialEstados ?? [],
        };
    }

    #validarPaginacion(numeroPagina, limitePorPagina) {
        if (!Number.isInteger(numeroPagina) || numeroPagina < 1) {
            throw new BadRequestError(Errores.TIPO.PAGINA_INVALIDA);
        }

        if (!Number.isInteger(limitePorPagina) || limitePorPagina < 1) {
            throw new BadRequestError(Errores.TIPO.LIMITE_INVALIDO);
        }
    }

    #validarTurnoId(turnoId) {
        if (typeof turnoId !== "string" || turnoId.trim() === "" || !mongoose.isValidObjectId(turnoId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }
    }

    #validarFiltros(filtros) {
        if (!filtros || typeof filtros !== "object" || Array.isArray(filtros)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }

        const obraSocialId = filtros.obraSocialId;
        const planId = filtros.planId;

        if (typeof obraSocialId !== "string" || !mongoose.isValidObjectId(obraSocialId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }

        if (typeof planId !== "string" || !mongoose.isValidObjectId(planId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }

        if (filtros.costoMin !== undefined && Number.isNaN(Number(filtros.costoMin))) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        }

        if (filtros.costoMax !== undefined && Number.isNaN(Number(filtros.costoMax))) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        }

        if (
            filtros.costoMin !== undefined &&
            filtros.costoMax !== undefined &&
            Number(filtros.costoMin) > Number(filtros.costoMax)
        ) {
            throw new BadRequestError(Errores.TIPO.RANGO_COSTO_INVALIDO);
        }

        if (filtros.costoMin !== undefined) {
            filtros.costoMin = Number(filtros.costoMin);
        }

        if (filtros.costoMax !== undefined) {
            filtros.costoMax = Number(filtros.costoMax);
        }
    }
}

export const turnoService = new TurnoService();
