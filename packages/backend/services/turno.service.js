import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import mongoose from "mongoose";
import { TurnoRepository } from "../repository/turno.repository.js";
import { TurnoDisponibleDTO } from "../dto/TurnoDisponibleDTO.js";
import { PlanService } from "./plan.service.js";
import Agenda from "../domain/services/Agenda.js";
import medicoService from "./medico.service.js";
import { Errores } from "../domain/enums/Messages.js";
import { notificacionService } from "./notificacion.service.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";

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

        const turnosConCobertura = await Promise.all(turnos.map(async (turno) => {
            const cobertura = await this.#calcularCoberturaDelTurno(turno, filtros);

            return this.#toResponse({
                ...turno,
                cobertura: cobertura.tipo,
                montoPaciente: cobertura.montoPaciente,
            });
        }));

        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);

        return {
            turnos: turnosConCobertura,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos,
        };
    }

    #toResponse(turnosConCobertura) {
        return new TurnoDisponibleDTO(turnosConCobertura);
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

    listarTurnos(filtros = {}) {
        let turnos = this.agenda.historialTurnos;

        if (filtros.medicoId) {
            turnos = turnos.filter((turno) => turno.medico.id === filtros.medicoId);
        }

        if (filtros.practica) {
            turnos = turnos.filter((turno) => turno.practica === filtros.practica);
        }

        if (filtros.especialidad) {
            turnos = turnos.filter((turno) => turno.especialidad === filtros.especialidad);
        }

        return turnos.map((turno) => this.#serializar(turno));
    }

    async reservarTurno(turnoId, paciente, servicio) {
        const turno = this.#obtenerEntidadTurnoPorId(turnoId);

        const { practica, especialidad, costo } = this.#resolverServicio(turno.medico, servicio);

        turno.practica = practica;
        turno.especialidad = especialidad;
        turno.costo = costo;

        const notification = turno.actualizarEstado(EstadoTurno.RESERVADO, paciente, motivo = "Reserva de turno por parte del paciente");

        if (notification) {
            await this.notificationService.save(this.#mapearNotificacion(notification));
        }

        return this.#serializar(turno);
    }

    async cancelarTurno(turnoId, quien, motivo) {
        const turno = this.#obtenerEntidadTurnoPorId(turnoId);
        
        const notification = turno.actualizarEstado(EstadoTurno.CANCELADO, quien, motivo);

        if (notification) {
            await this.notificationService.save(this.#mapearNotificacion(notification));
        }

        return this.#serializar(turno);
    }

    #resolverServicio(medico, servicio) {
        const esEspecialidad = medico.especialidades.includes(servicio);
        const esPractica = medico.practicas.includes(servicio);

        if (!esEspecialidad && !esPractica) {
            throw new UnprocessableEntityError(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return {
            practica: esPractica ? servicio : null,
            especialidad: esEspecialidad ? servicio : null,
            costo: esEspecialidad ? servicio.costoConsulta : servicio.costo,
        };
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

        const turnos = this.agenda.generarTurnosPara(
            medico,
            cantidadDias,
            duracion
        );

        await this.turnoRepository.guardarMuchos(turnos);

        return turnos.map((turno) => this.#serializar(turno));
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

    #obtenerEntidadTurnoPorId(turnoId) {
        this.#validarTurnoId(turnoId);

        const turno = this.agenda.historialTurnos.find((item) => item.id === turnoId);

        if (!turno) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return turno;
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

    #serializar(turno) {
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

    #validarPaginacion(numeroPagina, limitePorPagina) {
        if (!Number.isInteger(numeroPagina) || numeroPagina < 1) {
            throw new BadRequestError(Errores.TIPO.PAGINA_INVALIDA);
        }

        if (!Number.isInteger(limitePorPagina) || limitePorPagina < 1) {
            throw new BadRequestError(Errores.TIPO.LIMITE_INVALIDO);
        }
    }

    #validarTurnoId(turnoId) {
        if (typeof turnoId !== "string" || turnoId.trim() === "") {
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

        if (filtros.costoMin !== undefined && isNaN(Number(filtros.costoMin))) {
            throw new BadRequestError(Errores.TIPO.COSTO_MIN_INVALIDO);
        }

        if (filtros.costoMax !== undefined && isNaN(Number(filtros.costoMax))) {
            throw new BadRequestError(Errores.TIPO.COSTO_MAX_INVALIDO);
        }

        if (
            filtros.costoMin !== undefined &&
            filtros.costoMax !== undefined &&
            Number(filtros.costoMin) > Number(filtros.costoMax)
        ) {
            throw new BadRequestError(Errores.TIPO.RANGO_COSTOS_INVALIDO);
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
