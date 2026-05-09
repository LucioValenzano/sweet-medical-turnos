// import {
//     BadRequestError,
//     ConflictError,
//     NotFoundError,
//     UnprocessableEntityError
// } from "../errors/AppError.js"
import { BadRequestError } from "../errors/AppError.js"
import { TurnoRepository } from "../repository/turno.repository.js";
import { TurnoDisponibleDTO } from "../dto/TurnoDisponibleDTO.js";
import { PlanService } from "./plan.service.js";
import Agenda  from "../domain/services/Agenda.js";
import medicoService  from "./medico.service.js";
import {Errores} from "../domain/enums/Messages.js";

export class TurnoService {
    constructor({
        turnoRepository = new TurnoRepository()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.planService = new PlanService();
        this.agenda = new Agenda();
    }

    async buscarDisponibles ({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        numeroPagina = Number(numeroPagina)
        limitePorPagina = Number(limitePorPagina)
        this.validarPaginacion(numeroPagina, limitePorPagina)
        this.validarFiltros(filtros)

        const { turnos, totalTurnos } = await this.turnoRepository.obtenerPaginados(
            numeroPagina,
            limitePorPagina,
            filtros
        )

        const turnosConCobertura = turnos.map((turno) => {
            const cobertura = this.calcularCoberturaDelTurno(turno, filtros)

            return this.toResponse({
                ...turno,
                cobertura: cobertura.tipo,
                montoPaciente: cobertura.montoPaciente
            })
        })

        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina)

        return {
            turnos: turnosConCobertura,
            numeroPagina,
            limitePorPagina,
            totalPaginas: totalPaginas,
            totalTurnos: totalTurnos
        }
    }

    toResponse(turnosConCobertura) {
        return new TurnoDisponibleDTO(turnosConCobertura)
    }

    calcularCoberturaDelTurno(turno, filtros) {
        const plan = this.planService.obtenerPorId(filtros.planId)

        if (!plan) {
            return {
                tipo: "NO_CUBIERTA",
                montoPaciente: turno.costo
            }
        }

        if (turno.practica || turno.especialidad) {
            const coberturaNivel = plan.obtenerCobertura(turno.practica || turno.especialidad)
            const montoPaciente = plan.calcularMontoPaciente(turno)

            return {
                tipo: coberturaNivel ?? "NO_CUBIERTA",
                montoPaciente: montoPaciente
            }
        }

        return {
            tipo: "NO_CUBIERTA",
            montoPaciente: turno.costo
        }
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

    generarTurnosDisponiblesAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
            this.generarTurnosDisponibles(medicoId, cantidadDias);
        }, 0);

        return {
            message: "La generación de turnos fue iniciada correctamente",
            medicoId,
            cantidadDias,
        };
    }

    generarTurnosDisponibles(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerEntidadMedicoPorId(medicoId);
        const servicio = this.#obtenerServicioParaGenerarTurnos(medico);

        const turnos = this.agenda.generarTurnosPara(
            servicio,
            medico,
            cantidadDias
        );

        return turnos.map((turno) => this.#serializar(turno));
    }

    regenerarTurnosPorCambioDisponibilidadAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
            this.regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias);
        }, 0);

        return {
        message:
            "La regeneración de turnos por cambio de disponibilidad fue iniciada correctamente",
        medicoId,
        cantidadDias,
        };
    }

    regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerEntidadMedicoPorId(medicoId);

        this.agenda.refrescarTurnosSegunDisponibilidad(medico);

        return this.generarTurnosDisponibles(medicoId, cantidadDias);
    }

    #obtenerServicioParaGenerarTurnos(medico) {
        /* 
            Se asume que el medico tiene al menos una practica o especialidad,
            ya que no se le permitiria cargar disponibilidades de lo contrario.
        */

        const servicio = medico.practicas[0] ?? medico.especialidades[0];

        if (!servicio) {
            throw new BadRequestError(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return servicio;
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

    validarPaginacion(numeroPagina, limitePorPagina) {
        if (!Number.isInteger(numeroPagina) || numeroPagina < 1) {
            throw new BadRequestError("numeroPagina debe ser un entero mayor o igual a 1")
        }

        if (!Number.isInteger(limitePorPagina) || limitePorPagina < 1) {
            throw new BadRequestError("limitePorPagina debe ser un entero mayor o igual a 1")
        }
    }

    validarFiltros(filtros) {
        if (!filtros || typeof filtros !== "object" || Array.isArray(filtros)) {
            throw new BadRequestError("filtros debe ser un objeto")
        }

        const obraSocialId = Number(filtros.obraSocialId)
        const planId = Number(filtros.planId)

        if (!Number.isInteger(obraSocialId) || obraSocialId <= 0) {
            throw new BadRequestError("obraSocialId debe ser un entero positivo")
        }

        if (!Number.isInteger(planId) || planId <= 0) {
            throw new BadRequestError("planId debe ser un entero positivo")
        }

        if (filtros.costoMin !== undefined && isNaN(Number(filtros.costoMin))) {
            throw new BadRequestError("costoMin debe ser numérico")
        }

        if (filtros.costoMax !== undefined && isNaN(Number(filtros.costoMax))) {
            throw new BadRequestError("costoMax debe ser numérico")
        }

        if (
            filtros.costoMin !== undefined &&
            filtros.costoMax !== undefined &&
            Number(filtros.costoMin) > Number(filtros.costoMax)
        ) {
            throw new BadRequestError("costoMin no puede ser mayor que costoMax")
        }

        filtros.obraSocialId = obraSocialId
        filtros.planId = planId

        if (filtros.costoMin !== undefined) {
            filtros.costoMin = Number(filtros.costoMin)
        }

        if (filtros.costoMax !== undefined) {
            filtros.costoMax = Number(filtros.costoMax)
        }
    }
}

export const turnoService = new TurnoService();

