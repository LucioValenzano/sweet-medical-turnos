// import {
//     BadRequestError,
//     ConflictError,
//     NotFoundError,
//     UnprocessableEntityError
// } from "../errors/AppError.js"
import { TurnoRepository } from "../repository/TurnoRepository.js";

export class TurnoService {
    constructor({
        turnoRepository = new TurnoRepository()
    } = {}) {
        this.turnoRepository = turnoRepository;
    }

    async buscarDisponibles ({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        this.validarPaginacion(numeroPagina, limitePorPagina)
        this.validarFiltros(filtros)

        const { turnos, totalTurnos } = await this.turnoRepository.obtenerPaginados(
            numeroPagina,
            limitePorPagina,
            filtros
        )

        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina)

        return {
            turnos,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos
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
