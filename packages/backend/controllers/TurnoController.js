// import {
//     BadRequestError,
// } from "../errors/AppError.js"
import { TurnoService } from "../services/TurnoService.js";

export class TurnoController {
    constructor({
        turnoService = new TurnoService()
    } = {}) {
        this.turnoService = turnoService
    }

    buscarDisponibles = async (req, res, next) => {
        try {
            const paginacion = this.extraerPaginacion(req.query)
            const filtros = this.extraerFiltros(req.query)
            const resultado = await this.turnoService.buscarDisponibles({ ...paginacion, filtros })

            return res.status(200).json({
                status: "success",
                data: resultado.turnos,
                paginacion: {
                    numeroPagina: resultado.numeroPagina,
                    limitePorPagina: resultado.limitePorPagina,
                    totalPaginas: resultado.totalPaginas,
                    totalTurnos: resultado.totalTurnos
                }
            })
        } catch (error) {
            return next(error)
        }
    }

    extraerPaginacion(query = {}) {
        return {
            numeroPagina: query.numeroPagina !== undefined ? Number.parseInt(query.numeroPagina, 10) : 1,
            limitePorPagina: query.limitePorPagina !== undefined ? Number.parseInt(query.limitePorPagina, 10) : 10
        }
    }

    extraerFiltros(query = {}) {
        const filtros = {}

        if (query.costoMin !== undefined) {
            filtros.costoMin = Number.parseFloat(query.costoMin)
        }
        if (query.costoMax !== undefined) {
            filtros.costoMax = Number.parseFloat(query.costoMax)
        }
        if (query.especialidad !== undefined) {
            filtros.especialidad = query.especialidad
        }
        if (query.practica !== undefined) {
            filtros.practica = query.practica
        }
        if (query.sede !== undefined) {
            filtros.sede = query.sede
        }
        if (query.medico !== undefined) {
            filtros.medico = query.medico
        }
        if (query.fechaHoraDesde !== undefined) {
            filtros.fechaHoraDesde = query.fechaHoraDesde
        }
        if (query.fechaHoraHasta !== undefined) {
            filtros.fechaHoraHasta = query.fechaHoraHasta
        }

        return filtros
    }
}
