import EstadoTurno from "../domain/enums/EstadoTurno.js";
import { TurnoModel } from "../models/turno.model.js";

export class TurnoRepository {
    constructor({ model = TurnoModel } = {}) {
        this.model = model;
    }

    async obtenerTurnosPaginados(numeroPagina, limitePorPagina, filtros = {}) {
        const query = this.#crearQueryGestionTurnos(filtros);
        const sort = { fechaHora: filtros.direccion === "desc" ? -1 : 1 };
        const skip = (numeroPagina - 1) * limitePorPagina;

        const [turnos, totalTurnos] = await Promise.all([
            this.model.find(query).sort(sort).skip(skip).limit(limitePorPagina).lean(),
            this.model.countDocuments(query),
        ]);

        return { turnos, totalTurnos };
    }

    #crearQueryGestionTurnos(filtros = {}) {
        const query = {};

        if (filtros.medicoId !== undefined) {
            query["medico.id"] = String(filtros.medicoId);
        }

        if (filtros.estado !== undefined) {
            query.estado = filtros.estado;
        }

        if (filtros.sede !== undefined) {
            query["sede.nombre"] = new RegExp(`^${filtros.sede}$`, "i");
        }

        if (filtros.fechaHoraDesde || filtros.fechaHoraHasta) {
            query.fechaHora = {};

            if (filtros.fechaHoraDesde) {
            query.fechaHora.$gte = filtros.fechaHoraDesde;
            }

            if (filtros.fechaHoraHasta) {
            query.fechaHora.$lte = filtros.fechaHoraHasta;
            }
        }

        return query;
    }

    async obtenerTodos() {
        return this.model.find({ estado: EstadoTurno.DISPONIBLE }).lean();
    }

    async obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
        const query = this.#crearQueryDisponibles(filtros);
        const sort = this.#crearOrdenamiento(filtros);
        const skip = (numeroPagina - 1) * limitePorPagina;

        const [turnos, totalTurnos] = await Promise.all([
            this.model.find(query).sort(sort).skip(skip).limit(limitePorPagina).lean(),
            this.model.countDocuments(query),
        ]);

        return { turnos, totalTurnos };
    }

    async obtenerDisponibles(filtros = {}) {
        const query = this.#crearQueryDisponibles(filtros);
        return this.model.find(query).lean();
    }

    async obtenerPorPaciente(pacienteId, { numeroPagina, limitePorPagina, filtros = {} }) {
        const query = { "paciente.id": String(pacienteId) };

        if (filtros.estado) {
            query.estado = filtros.estado;
        }

        if (filtros.fechaHoraDesde || filtros.fechaHoraHasta) {
            query.fechaHora = {};

            if (filtros.fechaHoraDesde) {
                query.fechaHora.$gte = filtros.fechaHoraDesde;
            }

            if (filtros.fechaHoraHasta) {
                query.fechaHora.$lte = filtros.fechaHoraHasta;
            }
        }

        const sort = { fechaHora: filtros.direccion === "asc" ? 1 : -1 };
        const skip = (numeroPagina - 1) * limitePorPagina;

        const [turnos, totalTurnos] = await Promise.all([
            this.model.find(query).sort(sort).skip(skip).limit(limitePorPagina).lean(),
            this.model.countDocuments(query),
        ]);

        return { turnos, totalTurnos };
    }

    async guardarMuchos(turnos = []) {
        if (turnos.length === 0) {
            return [];
        }

        const documentos = turnos.map((turno) => this.#mapearTurnoADocumento(turno));

        try {
            return await this.model.insertMany(documentos, { ordered: false });
        } catch (error) {
            if (error?.insertedDocs?.length > 0) {
                return error.insertedDocs;
            }

            if (error?.code === 11000 || error?.writeErrors) {
                const insertados = error?.insertedDocs ?? [];

                if (insertados.length > 0) {
                    return insertados;
                }

                return [];
            }

            throw error;
        }
    }

    async obtenerPorId(turnoId) {
        return this.model.findById(turnoId).lean();
    }

    async actualizar(turnoId, datos) {
        return this.model.findByIdAndUpdate(turnoId, { $set: datos }, { returnDocument: "after" }).lean();
    }

    async actualizarEstado(turnoId, estado, cambioEstado = null) {
        const update = {
            $set: { estado },
        };

        if (cambioEstado) {
            update.$push = { historialEstados: cambioEstado };
        }

        return this.model.findByIdAndUpdate(turnoId, update, { returnDocument: "after" }).lean();
    }

    async eliminarDisponiblesFuturosPorMedico(medicoId, fechaDesde = new Date()) {
        return this.model.deleteMany({
            "medico.id": String(medicoId),
            estado: EstadoTurno.DISPONIBLE,
            fechaHora: { $gt: fechaDesde },
        });
    }

    async obtenerDisponiblesFuturosPorMedico(medicoId, fechaDesde = new Date()) {
        return this.model
            .find({
                "medico.id": String(medicoId),
                estado: EstadoTurno.DISPONIBLE,
                fechaHora: { $gte: fechaDesde },
            })
            .lean();
    }

    #crearQueryDisponibles(filtros) {
        const query = {
            estado: EstadoTurno.DISPONIBLE,
        };

        if (filtros.medicoId !== undefined) {
            query["medico.id"] = String(filtros.medicoId);
        }

        if (filtros.medicoNombre !== undefined) {
            query["medico.nombre"] = new RegExp(filtros.medicoNombre, "i");
        }

        if (filtros.especialidad !== undefined) {
            query["especialidad.nombre"] = new RegExp(`^${filtros.especialidad}$`, "i");
        }

        if (filtros.practica !== undefined) {
            query["practica.nombre"] = new RegExp(`^${filtros.practica}$`, "i");
        }

        if (filtros.sede !== undefined) {
            query["sede.nombre"] = new RegExp(`^${filtros.sede}$`, "i");
        }

        if (filtros.fechaHoraDesde || filtros.fechaHoraHasta) {
            query.fechaHora = {};

            if (filtros.fechaHoraDesde) {
                query.fechaHora.$gte = filtros.fechaHoraDesde;
            }

            if (filtros.fechaHoraHasta) {
                query.fechaHora.$lte = filtros.fechaHoraHasta;
            }
        }

        if (filtros.costoMin !== undefined || filtros.costoMax !== undefined) {
            query.costo = {};

            if (filtros.costoMin !== undefined) {
                query.costo.$gte = filtros.costoMin;
            }

            if (filtros.costoMax !== undefined) {
                query.costo.$lte = filtros.costoMax;
            }
        }

        return query;
    }

    #crearOrdenamiento(filtros) {
        const direccion = filtros.direccion === "desc" ? -1 : 1;

        if (filtros.ordenarPor === "costo") {
            return { costo: direccion };
        }

        return { fechaHora: direccion };
    }

    #resolverUsuarioMedico(medico) {
        if (!medico) {
            return undefined;
        }

        if (typeof medico.usuario === "string") {
            return medico.usuario;
        }

        return medico.usuario?.nombreUsuario ?? medico.usuario?.id ?? undefined;
    }

    #normalizarSede(sede) {
        if (sede == null) {
            return undefined;
        }

        if (typeof sede === "string") {
            return { nombre: sede };
        }

        if (typeof sede === "object") {
            return {
                id: sede.id,
                nombre: sede.nombre ?? String(sede),
                direccion: sede.direccion,
            };
        }

        return undefined;
    }

    #mapearTurnoADocumento(turno) {
        return {
            medico: {
                id: turno.medico?.id,
                usuario: this.#resolverUsuarioMedico(turno.medico),
                nombre: turno.medico?.nombre,
                matricula: turno.medico?.matricula,
            },
            paciente: turno.paciente ?? null,
            fechaHora: turno.fechaHora,
            sede: this.#normalizarSede(turno.sede),
            practica: turno.practica ?? null,
            especialidad: turno.especialidad ?? null,
            estado: turno.estado,
            historialEstados: turno.historialEstados ?? [],
            costo: turno.costo ?? null,
        };
    }
}
