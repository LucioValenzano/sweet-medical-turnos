import { Turno } from "../domain/Turno.js"
// import {
//     BadRequestError,
//     ConflictError,
//     NotFoundError,
//     UnprocessableEntityError
// } from "../errors/AppError.js"
import { TurnoRespository } from "../repositories/TurnoRespository.js";

export class TurnoService {
    constructor({
        TurnoRespository = new TurnoRespository()
    } = {}) {
        this.TurnoRespository = TurnoRespository;
    }

    async buscarDisponibles ({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        this.validarPaginacion(numeroPagina, limitePorPagina)
        this.validarFiltros(filtros)

        const { turnos, totalTurno } = this.turnoRepository.obtenerPaginados(
            numeroPagina,
            limitePorPagina,
            filtros
        )

        const totalPaginas = totalTurno === 0 ? 0 : Math.ceil(totalTurno / limitePorPagina)

        return {
            turnos,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurno
        }
    }
}