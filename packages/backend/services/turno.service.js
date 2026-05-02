// import {
//     BadRequestError,
//     ConflictError,
//     NotFoundError,
//     UnprocessableEntityError
// } from "../errors/AppError.js"
import { TurnoRepository } from "../repository/turno.repository.js";
import { TurnoDisponibleDTO } from "../dto/TurnoDisponibleDTO.js";
import { PlanService } from "./plan.service.js";

export class TurnoService {
    constructor({
        turnoRepository = new TurnoRepository()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.planService = new PlanService();
    }

    async buscarDisponibles ({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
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

    validarPaginacion(numeroPagina, limitePorPagina) {
        if (!Number.isInteger(numeroPagina) || numeroPagina < 1) {
            throw new Error("numeroPagina debe ser un entero mayor o igual a 1")
        }

        if (!Number.isInteger(limitePorPagina) || limitePorPagina < 1) {
            throw new Error("limitePorPagina debe ser un entero mayor o igual a 1")
        }
    }

    validarFiltros(filtros) {
        if (filtros === null || typeof filtros !== "object" || Array.isArray(filtros)) {
            throw new Error("filtros debe ser un objeto")
        }
    }
}
