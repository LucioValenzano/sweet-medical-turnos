import { PlanRepository } from "../repository/plan.repository.js";

export class PlanService {
    constructor({
        planRepository = new PlanRepository()
    } = {}) {
        this.planRepository = planRepository;
    }

    obtenerPorId(id) {
        const plan = this.planRepository.obtenerPorId(id)
        return plan
    }
}

