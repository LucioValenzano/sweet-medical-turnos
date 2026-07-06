import { Plan } from "../domain/entities/Plan.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { PlanRepository } from "../repository/plan.repository.js";
import { obraSocialService } from "./obraSocial.service.js";
import { ObraSocialRepository } from "../repository/obraSocial.repository.js";
import { PacienteRepository } from "../repository/paciente.repository.js";
import CoberturaEspecialidad from "../domain/entities/CoberturaEspecialidad.js";
import CoberturaPractica from "../domain/entities/CoberturaPractica.js";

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
        this.#aplicarCoberturas(plan, payload);

        try {
            const planGuardado = await this.planRepository.save(this.serializar(plan));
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
        await this.obraSocialService.obtenerCoberturaSinCobertura();
        const planes = await this.planRepository.obtenerTodos();
        return planes.map((plan) => this.serializar(plan));
    }

    async actualizarPlan(id, payload = {}) {
        const planExistente = await this.obtenerEntidadPorId(id);
        const nombre = this.normalizarNombre(payload.nombre, "nombre");
        const obraSocialId = payload.obraSocialId
            ? String(payload.obraSocialId)
            : String(planExistente.obraSocialId);

        this.#aplicarCoberturas(planExistente, payload);

        await this.obraSocialService.obtenerEntidadPorId(obraSocialId);

        try {
            const actualizado = await this.planRepository.actualizar(id, {
                nombre,
                obraSocial: obraSocialId,
                coberturasEspecialidad: planExistente.coberturasEspecialidad.map((cobertura) =>
                    this.#serializarCoberturaEspecialidad(cobertura),
                ),
                coberturasPractica: planExistente.coberturasPractica.map((cobertura) =>
                    this.#serializarCoberturaPractica(cobertura),
                ),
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
            id: String(plan._id ?? plan.id ?? ""),
            nombre: plan.nombre,
            obraSocialId: String(plan.obraSocial?._id ?? plan.obraSocial ?? plan.obraSocialId),
            coberturasEspecialidad: (plan.coberturasEspecialidad ?? []).map((cobertura) =>
                this.#serializarCoberturaEspecialidad(cobertura),
            ),
            coberturasPractica: (plan.coberturasPractica ?? []).map((cobertura) =>
                this.#serializarCoberturaPractica(cobertura),
            ),
        };
    }

    #reconstruirEntidadPlan(planPersistido) {
        const plan = new Plan(
            planPersistido.nombre,
            String(planPersistido.obraSocial?._id ?? planPersistido.obraSocial),
        );

        plan.id = String(planPersistido._id);
        plan._id = planPersistido._id;
        this.#aplicarCoberturas(plan, planPersistido);

        return plan;
    }

    #aplicarCoberturas(plan, payload = {}) {
        if (payload.coberturasEspecialidad !== undefined) {
            plan.coberturasEspecialidad = (payload.coberturasEspecialidad ?? []).map((cobertura) =>
                this.#reconstruirCoberturaEspecialidad(cobertura),
            );
        }

        if (payload.coberturasPractica !== undefined) {
            plan.coberturasPractica = (payload.coberturasPractica ?? []).map((cobertura) =>
                this.#reconstruirCoberturaPractica(cobertura),
            );
        }
    }

    #reconstruirCoberturaEspecialidad(coberturaPersistida = {}) {
        const especialidadId = this.#normalizarIdCobertura(
            coberturaPersistida.especialidad?.id ?? coberturaPersistida.especialidad?._id,
            "coberturasEspecialidad.especialidad.id",
        );
        const nombre = this.normalizarNombre(
            coberturaPersistida.especialidad?.nombre,
            "coberturasEspecialidad.especialidad.nombre",
        );
        const nivel = this.#normalizarNivelCobertura(coberturaPersistida.nivel);

        return new CoberturaEspecialidad(
            { id: especialidadId, nombre },
            nivel,
        );
    }

    #reconstruirCoberturaPractica(coberturaPersistida = {}) {
        const practicaId = this.#normalizarIdCobertura(
            coberturaPersistida.practica?.id ?? coberturaPersistida.practica?._id,
            "coberturasPractica.practica.id",
        );
        const codigo = this.normalizarNombre(
            coberturaPersistida.practica?.codigo,
            "coberturasPractica.practica.codigo",
        );
        const nombre = this.normalizarNombre(
            coberturaPersistida.practica?.nombre,
            "coberturasPractica.practica.nombre",
        );
        const nivel = this.#normalizarNivelCobertura(coberturaPersistida.nivel);

        return new CoberturaPractica(
            { id: practicaId, codigo, nombre },
            nivel,
        );
    }

    #serializarCoberturaEspecialidad(cobertura) {
        return {
            especialidad: {
                id: String(cobertura.especialidad.id),
                nombre: cobertura.especialidad.nombre,
            },
            nivel: cobertura.nivel,
        };
    }

    #serializarCoberturaPractica(cobertura) {
        return {
            practica: {
                id: String(cobertura.practica.id),
                codigo: cobertura.practica.codigo,
                nombre: cobertura.practica.nombre,
            },
            nivel: cobertura.nivel,
        };
    }

    #normalizarIdCobertura(valor, campo) {
        if (valor === undefined || valor === null || String(valor).trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(campo));
        }

        return String(valor).trim();
    }

    #normalizarNivelCobertura(valor) {
        const nivel = typeof valor === "string" ? valor.trim().toUpperCase() : "";
        const nivelesValidos = ["TOTAL", "PARCIAL", "NO_CUBIERTA"];

        if (!nivelesValidos.includes(nivel)) {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("nivel"));
        }

        return nivel;
    }
}

export const planService = new PlanService();
export default planService;

