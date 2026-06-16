import { Plan } from "../domain/entities/Plan.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { PlanRepository } from "../repository/plan.repository.js";
import { obraSocialService } from "./obraSocial.service.js";
import { ObraSocialRepository } from "../repository/obraSocial.repository.js";
import { PacienteRepository } from "../repository/paciente.repository.js";

export class PlanService {
    constructor({
        planRepository = new PlanRepository(),
        obraSocialService: obraSocialServiceDependency = obraSocialService,
        obraSocialRepository = new ObraSocialRepository(),
        pacienteRepository = new PacienteRepository(),
    } = {}) {
        this.planRepository = planRepository;
        this.obraSocialService = obraSocialServiceDependency;
        this.obraSocialRepository = obraSocialRepository;
        this.pacienteRepository = pacienteRepository;
    }

    async obtenerPorId(id) {
        const planId = this.obraSocialService.normalizarObjectId(id, "planId");
        const plan = await this.planRepository.obtenerPorId(planId);

        if (!plan) {
            return null;
        }

        return this.#reconstruirEntidadPlan(plan);
    }

    async obtenerEntidadPorId(id) {
        const plan = await this.obtenerPorId(id);

        if (!plan) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return plan;
    }

    async obtenerPlanPorId(id) {
        return this.serializar(await this.obtenerEntidadPorId(id));
    }

    async crearPlan(payload = {}) {
        const nombre = this.normalizarNombre(payload.nombre, "nombre");
        const obraSocial = await this.obraSocialService.obtenerEntidadPorId(payload.obraSocialId);
        const plan = new Plan(nombre, String(obraSocial._id));

        try {
            const planGuardado = await this.planRepository.save(plan);
            await this.obraSocialRepository.agregarPlan(obraSocial._id, planGuardado._id);
            const planPersistido = await this.planRepository.obtenerPorId(planGuardado._id);
            return this.serializar(planPersistido);
        } catch (error) {
            if (error?.code === 11000) {
                throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
            }

            throw error;
        }
    }

    async listarPlanes() {
        const planes = await this.planRepository.obtenerTodos();
        return planes.map((plan) => this.serializar(plan));
    }

    async actualizarPlan(id, payload = {}) {
        const planExistente = await this.obtenerEntidadPorId(id);
        const nombre = this.normalizarNombre(payload.nombre, "nombre");
        const obraSocialId = payload.obraSocialId
            ? String(payload.obraSocialId)
            : String(planExistente.obraSocialId);

        await this.obraSocialService.obtenerEntidadPorId(obraSocialId);

        try {
            const actualizado = await this.planRepository.actualizar(id, {
                nombre,
                obraSocial: obraSocialId,
            });

            return this.serializar(actualizado);
        } catch (error) {
            if (error?.code === 11000) {
                throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
            }

            throw error;
        }
    }

    async eliminarPlan(id) {
        await this.obtenerEntidadPorId(id);

        const pacientesAsociados = await this.pacienteRepository.contarPorPlan(id);
        if (pacientesAsociados > 0) {
            throw new ConflictError(Errores.ELEMENTO.EN_USO);
        }

        const plan = await this.planRepository.obtenerPorId(id);
        const obraSocialId = plan.obraSocial?._id ?? plan.obraSocial;

        await this.obraSocialRepository.quitarPlan(obraSocialId, id);
        await this.planRepository.eliminar(id);

        return { message: "Plan eliminado correctamente" };
    }

    normalizarNombre(valor, campo) {
        if (typeof valor !== "string" || valor.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(campo));
        }

        return valor.trim();
    }

    serializar(plan) {
        return {
            id: String(plan._id),
            nombre: plan.nombre,
            obraSocialId: String(plan.obraSocial?._id ?? plan.obraSocial),
        };
    }

    #reconstruirEntidadPlan(planPersistido) {
        const plan = new Plan(
            planPersistido.nombre,
            String(planPersistido.obraSocial?._id ?? planPersistido.obraSocial),
        );

        plan.id = String(planPersistido._id);
        plan._id = planPersistido._id;

        return plan;
    }
}

export const planService = new PlanService();
export default planService;

