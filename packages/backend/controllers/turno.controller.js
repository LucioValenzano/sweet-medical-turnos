import { turnoService } from "../services/turno.service.js";
import mongoose from "mongoose";
import { BadRequestError, ForbiddenError } from "../errors/AppError.js";
import { Errores } from "../domain/enums/Messages.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";
import { RolUsuario } from "../domain/enums/RolUsuario.js";

export class TurnoController {
    constructor({ turnoService: service = turnoService } = {}) {
        this.turnoService = service;
    }

    buscarTurnos = async (req, res, next) => {
        try {
            const paginacion = this.#extraerPaginacion(req.query);
            const query = { ...req.query };

            if (
                req.user?.roles?.includes(RolUsuario.MEDICO) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.medicoId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                query.medicoId = req.user.medicoId;
            }

            const filtros = this.#extraerFiltrosGestionTurnos(query);

            const resultado = await this.turnoService.buscarTurnos({
            ...paginacion,
            filtros,
            });

            return res.status(200).json({
            status: "success",
            data: resultado.turnos,
            paginacion: {
                numeroPagina: resultado.numeroPagina,
                limitePorPagina: resultado.limitePorPagina,
                totalPaginas: resultado.totalPaginas,
                totalTurnos: resultado.totalTurnos,
            },
            });
        } catch (error) {
            return next(error);
        }
    };

    #extraerFiltrosGestionTurnos(query = {}) {
        const filtros = {};

        if (query.medicoId !== undefined) {
            filtros.medicoId = this.#validarObjectId(query.medicoId, "medicoId");
        }

        if (query.estado !== undefined && query.estado !== "") {
            const estadosValidos = Object.values(EstadoTurno);

            if (!estadosValidos.includes(query.estado)) {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("estado"));
            }

            filtros.estado = query.estado;
        }

        if (query.sede !== undefined && query.sede !== "") {
            filtros.sede = this.#validarString(query.sede, "sede");
        }

        this.#aplicarFiltrosFecha(filtros, query);

        if (query.direccion !== undefined) {
            const direccionesValidas = ["asc", "desc"];

            if (!direccionesValidas.includes(query.direccion)) {
            throw new BadRequestError(Errores.TIPO.DIRECCION_INVALIDA);
            }

            filtros.direccion = query.direccion;
        }

        filtros.direccion = filtros.direccion ?? "asc";

        this.#validarRangoFechas(filtros);

        return filtros;
    }

    buscarDisponibles = async (req, res, next) => {
        try {
            const paginacion = this.#extraerPaginacion(req.query)
            const filtros = this.#extraerFiltros(req.query)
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

    historialPaciente = async (req, res, next) => {
        try {
            let pacienteId = req.query.pacienteId;

            if (
                req.user?.roles?.includes(RolUsuario.PACIENTE) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.pacienteId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }
                pacienteId = req.user.pacienteId;
            }

            pacienteId = this.#validarObjectId(pacienteId, "pacienteId");
            const paginacion = this.#extraerPaginacion(req.query);
            const filtros = this.#extraerFiltrosHistorial(req.query);
            const resultado = await this.turnoService.obtenerHistorialPorPaciente(pacienteId, {
                ...paginacion,
                filtros,
            });

            return res.status(200).json({
                status: "success",
                data: resultado.turnos,
                paginacion: {
                    numeroPagina: resultado.numeroPagina,
                    limitePorPagina: resultado.limitePorPagina,
                    totalPaginas: resultado.totalPaginas,
                    totalTurnos: resultado.totalTurnos,
                },
            });
        } catch (error) {
            return next(error);
        }
    };

    #extraerPaginacion(query = {}) {
        const numeroPagina = query.numeroPagina !== undefined ? Number.parseInt(query.numeroPagina, 10) : 1
        const limitePorPagina = query.limitePorPagina !== undefined ? Number.parseInt(query.limitePorPagina, 10) : 10

        if (Number.isNaN(numeroPagina) || numeroPagina < 1) {
            throw new BadRequestError(Errores.TIPO.PAGINA_INVALIDA)
        }

        if (Number.isNaN(limitePorPagina) || limitePorPagina < 1) {
            throw new BadRequestError(Errores.TIPO.LIMITE_INVALIDO)
        }

        if (limitePorPagina > 50) {
            throw new BadRequestError(Errores.TIPO.LIMITE_EXCEDIDO)
        }

        return { numeroPagina, limitePorPagina }
    }

    #extraerFiltros(query = {}) {
        const filtros = {}
    
        if (!query.obraSocialId || !query.planId) {
            throw new BadRequestError(Errores.ELEMENTO.CAMPOS_REQUERIDOS)
        }
    
        const obraSocialId = this.#validarObjectId(query.obraSocialId, "obraSocialId")
        const planId = this.#validarObjectId(query.planId, "planId")
    
        filtros.obraSocialId = obraSocialId
        filtros.planId = planId
    
        if (query.costoMin !== undefined) {
            const costoMin = Number(query.costoMin)
            if (!Number.isFinite(costoMin) || costoMin < 0) {
                throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO)
            }
            filtros.costoMin = costoMin
        }
    
        if (query.costoMax !== undefined) {
            const costoMax = Number(query.costoMax)
            if (!Number.isFinite(costoMax) || costoMax < 0) {
                throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO)
            }
            filtros.costoMax = costoMax
        }
    
        if (query.especialidad !== undefined) {
            filtros.especialidad = this.#validarString(query.especialidad, "especialidad")
        }
    
        if (query.practica !== undefined) {
            filtros.practica = this.#validarString(query.practica, "practica")
        }
    
        if (query.sede !== undefined) {
            filtros.sede = this.#validarString(query.sede, "sede")
        }
    
        if (query.medico !== undefined && query.medico !== "") {
            if (mongoose.isValidObjectId(query.medico)) {
                filtros.medicoId = this.#validarObjectId(query.medico, "medico")
            } else {
                filtros.medicoNombre = this.#validarString(query.medico, "medico")
            }
        }

        if (query.medicoId !== undefined) {
            filtros.medicoId = this.#validarObjectId(query.medicoId, "medicoId")
        }
    
        if (query.pacienteId !== undefined) {
            const pacienteId = Number(query.pacienteId)
            if (!Number.isInteger(pacienteId) || pacienteId <= 0) {
                throw new BadRequestError(Errores.TIPO.ID_INVALIDO)
            }
            filtros.pacienteId = pacienteId
        }

        this.#aplicarFiltrosFecha(filtros, query);
    
        if (query.ordenarPor !== undefined) {
            const camposValidos = ["fecha", "costo"]
            if (!camposValidos.includes(query.ordenarPor)) {
                throw new BadRequestError(Errores.TIPO.ORDEN_INVALIDO)
            }
            filtros.ordenarPor = query.ordenarPor
        }
    
        if (query.direccion !== undefined) {
            const direccionesValidas = ["asc", "desc"]
            if (!direccionesValidas.includes(query.direccion)) {
                throw new BadRequestError(Errores.TIPO.DIRECCION_INVALIDA)
            }
            filtros.direccion = query.direccion
        }
    
        filtros.ordenarPor = filtros.ordenarPor ?? "fecha"
        filtros.direccion = filtros.direccion ?? "asc"
    
        if (filtros.costoMin !== undefined && filtros.costoMax !== undefined) {
            if (filtros.costoMin > filtros.costoMax) {
                throw new BadRequestError(Errores.TIPO.RANGO_COSTO_INVALIDO)
            }
        }
    
        this.#validarRangoFechas(filtros);

        return filtros
    }

    #extraerFiltrosHistorial(query = {}) {
        const filtros = {};

        if (query.estado !== undefined) {
            const estadosValidos = Object.values(EstadoTurno);

            if (!estadosValidos.includes(query.estado)) {
                throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("estado"));
            }

            filtros.estado = query.estado;
        }

        this.#aplicarFiltrosFecha(filtros, query);

        if (query.direccion !== undefined) {
            const direccionesValidas = ["asc", "desc"];

            if (!direccionesValidas.includes(query.direccion)) {
                throw new BadRequestError(Errores.TIPO.DIRECCION_INVALIDA);
            }

            filtros.direccion = query.direccion;
        }

        filtros.direccion = filtros.direccion ?? "desc";

        this.#validarRangoFechas(filtros);

        return filtros;
    }

    #aplicarFiltrosFecha(filtros, query) {
        if (query.fechaHoraDesde !== undefined) {
            const fecha = new Date(query.fechaHoraDesde);

            if (Number.isNaN(fecha.getTime())) {
                throw new BadRequestError(Errores.TIPO.FECHA_INVALIDA);
            }

            filtros.fechaHoraDesde = fecha;
        }

        if (query.fechaHoraHasta !== undefined) {
            const fecha = new Date(query.fechaHoraHasta);

            if (Number.isNaN(fecha.getTime())) {
                throw new BadRequestError(Errores.TIPO.FECHA_INVALIDA);
            }

            filtros.fechaHoraHasta = fecha;
        }
    }

    #validarRangoFechas(filtros) {
        if (filtros.fechaHoraDesde && filtros.fechaHoraHasta) {
            if (filtros.fechaHoraDesde > filtros.fechaHoraHasta) {
                throw new BadRequestError(Errores.TIPO.RANGO_FECHA_INVALIDO);
            }
        }
    }

    #validarString(valor, nombreCampo) {
        if (typeof valor !== "string" || valor.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(nombreCampo))
        }
        return valor.trim().toLowerCase()
    }

    #validarObjectId(valor, nombreCampo) {
        if (typeof valor !== "string" || !mongoose.isValidObjectId(valor)) {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(nombreCampo))
        }

        return valor.trim()
    }

    reservar = async (req, res, next) => {
        try {
            const { turnoId } = req.params
            const { servicio } = req.body
            let { pacienteId } = req.body ?? {}

            if (
                req.user?.roles?.includes(RolUsuario.PACIENTE) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.pacienteId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                if (pacienteId && String(pacienteId) !== String(req.user.pacienteId)) {
                    throw new ForbiddenError(Errores.TURNO.PACIENTE_NO_AUTORIZADO);
                }

                pacienteId = req.user.pacienteId;
            }

            const resultado = await this.turnoService.reservarTurno(turnoId, pacienteId, servicio)

            return res.status(200).json(resultado)
        } catch (error) {
            return next(error)
        }
    };

    cancelar = async (req, res, next) => {
        try {
            const { turnoId } = req.params
            let { pacienteId, medicoId, motivo } = req.body ?? {}

            if (
                req.user?.roles?.includes(RolUsuario.PACIENTE) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN) &&
                !req.user.roles.includes(RolUsuario.MEDICO)
            ) {
                if (!req.user.pacienteId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                if (pacienteId && String(pacienteId) !== String(req.user.pacienteId)) {
                    throw new ForbiddenError(Errores.TURNO.PACIENTE_NO_AUTORIZADO);
                }

                pacienteId = req.user.pacienteId;
                medicoId = undefined;
            } else if (
                req.user?.roles?.includes(RolUsuario.MEDICO) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.medicoId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                if (medicoId && String(medicoId) !== String(req.user.medicoId)) {
                    throw new ForbiddenError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
                }

                medicoId = req.user.medicoId;
                pacienteId = undefined;
            }

            const resultado = await this.turnoService.cancelarTurno(turnoId, {
                pacienteId,
                medicoId,
                motivo,
            })

            return res.status(200).json(resultado)
        } catch (error) {
            return next(error)
        }
    };

    realizar = async (req, res, next) => {
        try {
            const { turnoId } = req.params
            let { medicoId } = req.body ?? {}

            if (
                req.user?.roles?.includes(RolUsuario.MEDICO) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.medicoId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                if (medicoId && String(medicoId) !== String(req.user.medicoId)) {
                    throw new ForbiddenError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
                }

                medicoId = req.user.medicoId;
            }

            const resultado = await this.turnoService.marcarTurnoComoRealizado(turnoId, medicoId)

            return res.status(200).json(resultado)
        } catch (error) {
            return next(error)
        }
    };

    confirmar = async (req, res, next) => {
        try {
            const { turnoId } = req.params
            let { medicoId } = req.body ?? {}

            if (
                req.user?.roles?.includes(RolUsuario.MEDICO) &&
                !req.user.roles.includes(RolUsuario.SUPERADMIN)
            ) {
                if (!req.user.medicoId) {
                    throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
                }

                if (medicoId && String(medicoId) !== String(req.user.medicoId)) {
                    throw new ForbiddenError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
                }

                medicoId = req.user.medicoId;
            }

            const resultado = await this.turnoService.confirmarTurno(turnoId, medicoId)

            return res.status(200).json(resultado)
        } catch (error) {
            return next(error)
        }
    };

    generarDisponibles = (req, res, next) => {
        try {
            const { medicoId, cantidadDias = 30, duracion = 30 } = req.body ?? {}

            const resultado = this.turnoService.generarTurnosDisponiblesAsync(
                medicoId,
                cantidadDias,
                duracion
            )

            return res.status(202).json(resultado)
        } catch (error) {
            return next(error)
        }
    };

    regenerarPorCambioDisponibilidad = (req, res, next) => {
        try {
            const { medicoId, cantidadDias = 30, duracion = 30 } = req.body ?? {}
        
            const resultado = this.turnoService.regenerarTurnosPorCambioDisponibilidadAsync(
                medicoId,
                cantidadDias,
                duracion
            )
        
            return res.status(202).json(resultado)
        } catch (error) {
            return next(error)
        }
    };
}
