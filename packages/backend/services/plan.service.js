import { Plan } from "../domain/entities/Plan.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { PlanRepository } from "../repository/plan.repository.js";
import { obraSocialService } from "./obraSocial.service.js";
import { ObraSocialRepository } from "../repository/obraSocial.repository.js";

export class PlanService {
    constructor({
        planRepository = new PlanRepository(),
        obraSocialService: obraSocialServiceDependency = obraSocialService,
        obraSocialRepository = new ObraSocialRepository(),
    } = {}) {
        this.planRepository = planRepository;
        this.obraSocialService = obraSocialServiceDependency;
        this.obraSocialRepository = obraSocialRepository;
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

