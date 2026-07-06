import mongoose from "mongoose";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { ObraSocialRepository } from "../repository/obraSocial.repository.js";
import { PlanRepository } from "../repository/plan.repository.js";
import { PacienteRepository } from "../repository/paciente.repository.js";
import { SIN_COBERTURA_NOMBRE } from "../domain/constants/SinCobertura.js";

export class ObraSocialService {
    constructor({
        obraSocialRepository = new ObraSocialRepository(),
        planRepository = new PlanRepository(),
        pacienteRepository = new PacienteRepository(),
    } = {}) {
        this.obraSocialRepository = obraSocialRepository;
        this.planRepository = planRepository;
        this.pacienteRepository = pacienteRepository;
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
        await this.obtenerCoberturaSinCobertura();
        const obrasSociales = await this.obraSocialRepository.obtenerTodas();
        return obrasSociales.map((obraSocial) => this.serializar(obraSocial));
    }

    async obtenerCoberturaSinCobertura() {
        const obraSocial = await this.obraSocialRepository.asegurarPorNombre(SIN_COBERTURA_NOMBRE);
        const planDefault = await this.planRepository.asegurarPorNombreYObraSocial(
            SIN_COBERTURA_NOMBRE,
            obraSocial._id,
        );
        const plan = await this.planRepository.actualizar(planDefault._id, {
            nombre: SIN_COBERTURA_NOMBRE,
            obraSocial: obraSocial._id,
            coberturasEspecialidad: [],
            coberturasPractica: [],
        });

        await this.obraSocialRepository.agregarPlan(obraSocial._id, plan._id);

        return { obraSocial, plan };
    }

    async actualizarObraSocial(id, payload = {}) {
        await this.obtenerEntidadPorId(id);
        const nombre = this.normalizarNombre(payload.nombre, "nombre");

        try {
            const actualizada = await this.obraSocialRepository.actualizar(id, { nombre });
            return this.serializar(actualizada);
        } catch (error) {
            this.manejarErrorPersistencia(error);
        }
    }

    async eliminarObraSocial(id) {
        const obraSocial = await this.obtenerEntidadPorId(id);

        const pacientesAsociados = await this.pacienteRepository.contarPorObraSocial(obraSocial._id);
        if (pacientesAsociados > 0) {
            throw new ConflictError(Errores.ELEMENTO.EN_USO);
        }

        const planes = obraSocial.planes ?? [];
        for (const plan of planes) {
            const planId = plan._id ?? plan;
            const pacientesEnPlan = await this.pacienteRepository.contarPorPlan(planId);
            if (pacientesEnPlan > 0) {
                throw new ConflictError(Errores.ELEMENTO.EN_USO);
            }
            await this.planRepository.eliminar(planId);
        }

        await this.obraSocialRepository.eliminar(id);
        return { message: "Obra social eliminada correctamente" };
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
