// import {
//     BadRequestError,
// } from "../errors/AppError.js"
import { TurnoService } from "../services/turno.service.js";

export class TurnoController {
    constructor({
        turnoService = new TurnoService()
    } = {}) {
        this.turnoService = turnoService
    }

    buscarDisponibles = async (req, res, next) => {
        try {
            const paginacion = this.extraerPaginacion(req.query)
            const filtros = this.extraerFiltros(req.query, res)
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
        const numeroPagina = query.numeroPagina !== undefined ? Number.parseInt(query.numeroPagina, 10) : 1
        const limitePorPagina = query.limitePorPagina !== undefined ? Number.parseInt(query.limitePorPagina, 10) : 10

        if (Number.isNaN(numeroPagina) || numeroPagina < 1) {
            throw new Error("numeroPagina inválido")
        }

        if (Number.isNaN(limitePorPagina) || limitePorPagina < 1) {
            throw new Error("limitePorPagina inválido")
        }

        if (limitePorPagina > 50) {
            throw new Error("limitePorPagina demasiado grande")
        }

        return { numeroPagina, limitePorPagina }
    }

    extraerFiltros(query = {},res) {
        const filtros = {}

        if (!query.obraSocialId || !query.planId) {
            return res.status(400).json({
                status: "error",
                message: "obraSocialId y planId son obligatorios"
            })
        }
        const obraSocialId = Number(query.obraSocialId)
        const planId = Number(query.planId)
        filtros.obraSocialId = obraSocialId
        filtros.planId = planId

        if (query.costoMin !== undefined) {
            const costoMin = Number.parseFloat(query.costoMin)
            if (Number.isNaN(costoMin) || costoMin < 0) {
                throw new Error("costoMin inválido")
            }
            filtros.costoMin = costoMin
        }

        if (query.costoMax !== undefined) {
            const costoMax = Number.parseFloat(query.costoMax)
            if (Number.isNaN(costoMax) || costoMax < 0) {
                throw new Error("costoMax inválido")
            }
            filtros.costoMax = costoMax
        }

        if (query.especialidad !== undefined) {
            filtros.especialidad = this.validarString(query.especialidad, "especialidad")
        }

        if (query.practica !== undefined) {
            filtros.practica = this.validarString(query.practica, "practica")
        }

        if (query.sede !== undefined) {
            filtros.sede = this.validarString(query.sede, "sede")
        }

        if (query.medico !== undefined) {
            filtros.medico = this.validarString(query.medico, "medico")
        }

        if (query.pacienteId !== undefined) {
            filtros.pacienteId = this.validarString(query.pacienteId, "pacienteId")
        }

        if (query.fechaHoraDesde !== undefined) {
            const fecha = new Date(query.fechaHoraDesde)
            if (Number.isNaN(fecha.getTime())) {
                throw new Error("fechaHoraDesde inválida")
            }
            filtros.fechaHoraDesde = fecha
        }

        if (query.fechaHoraHasta !== undefined) {
            const fecha = new Date(query.fechaHoraHasta)
            if (Number.isNaN(fecha.getTime())) {
                throw new Error("fechaHoraHasta inválida")
            }
            filtros.fechaHoraHasta = fecha
        }

        if (query.ordenarPor !== undefined) {
            const camposValidos = ["fecha", "costo"]
            if (!camposValidos.includes(query.ordenarPor)) {
                throw new Error("ordenarPor inválido")
            }
            filtros.ordenarPor = query.ordenarPor
        }

        if (query.direccion !== undefined) {
            const direccionesValidas = ["asc", "desc"]
            if (!direccionesValidas.includes(query.direccion)) {
                throw new Error("direccion inválida")
            }
            filtros.direccion = query.direccion
        }

        filtros.ordenarPor = filtros.ordenarPor ?? "fecha"
        filtros.direccion = filtros.direccion ?? "asc"

        if (filtros.costoMin !== undefined && filtros.costoMax !== undefined) {
            if (filtros.costoMin > filtros.costoMax) {
                throw new Error("costoMin no puede ser mayor a costoMax")
            }
        }

        if (filtros.fechaHoraDesde && filtros.fechaHoraHasta) {
            if (filtros.fechaHoraDesde > filtros.fechaHoraHasta) {
                throw new Error("fechaHoraDesde no puede ser mayor a fechaHoraHasta")
            }
        }

        return filtros
    }

    validarString(valor, nombreCampo) {
        if (typeof valor !== "string" || valor.trim() === "") {
            throw new Error(`${nombreCampo} inválido`)
        }
        return valor.trim().toLowerCase()
    }

    listar = (req, res) => {
        try {
            const turnos = this.turnoService.listarTurnos(req.query);
            res.json(turnos);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    };

    generarDisponibles = (req, res) => {
        try {
            const { medicoId, cantidadDias } = req.body;

            const resultado = this.turnoService.generarTurnosDisponiblesAsync(
                medicoId,
                cantidadDias,
            );

            res.status(202).json(resultado);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    };

    regenerarPorCambioDisponibilidad = (req, res) => {
        try {
            const { medicoId, cantidadDias } = req.body;

            const resultado = this.turnoService.regenerarTurnosPorCambioDisponibilidadAsync(
                medicoId,
                cantidadDias,
            );

            res.status(202).json(resultado);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    };
}
