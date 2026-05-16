import mongoose from "mongoose";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { ObraSocialRepository } from "../repository/obraSocial.repository.js";

export class ObraSocialService {
    constructor({
        obraSocialRepository = new ObraSocialRepository(),
    } = {}) {
        this.obraSocialRepository = obraSocialRepository;
    }

    async crearObraSocial(payload = {}) {
        const nombre = this.normalizarNombre(payload.nombre, "nombre");

        try {
            return this.serializar(await this.obraSocialRepository.save({ nombre }));
        } catch (error) {
            this.manejarErrorPersistencia(error);
        }
    }

    async obtenerObraSocialPorId(id) {
        return this.serializar(await this.obtenerEntidadPorId(id));
    }

    async obtenerEntidadPorId(id) {
        const obraSocialId = this.normalizarObjectId(id, "obraSocialId");
        const obraSocial = await this.obraSocialRepository.obtenerPorId(obraSocialId);

        if (!obraSocial) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return obraSocial;
    }

    async listarObrasSociales() {
        const obrasSociales = await this.obraSocialRepository.obtenerTodas();
        return obrasSociales.map((obraSocial) => this.serializar(obraSocial));
    }

    normalizarObjectId(valor, campo) {
        if (typeof valor !== "string" || !mongoose.isValidObjectId(valor)) {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(campo));
        }

        return valor;
    }

    normalizarNombre(valor, campo) {
        if (typeof valor !== "string" || valor.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(campo));
        }

        return valor.trim();
    }

    serializar(obraSocial) {
        return {
            id: String(obraSocial._id),
            nombre: obraSocial.nombre,
            planes: Array.isArray(obraSocial.planes)
                ? obraSocial.planes.map((plan) => ({
                    id: String(plan._id),
                    nombre: plan.nombre,
                    obraSocialId: String(plan.obraSocial?._id ?? plan.obraSocial ?? obraSocial._id),
                }))
                : [],
        };
    }

    manejarErrorPersistencia(error) {
        if (error?.code === 11000) {
            throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
        }

        throw error;
    }
}

export const obraSocialService = new ObraSocialService();
export default obraSocialService;
