import { PlanModel } from "../models/plan.model.js";

export class PlanRepository {
    constructor({ model = PlanModel } = {}) {
        this.model = model;
    }

    async obtenerPorId(id) {
        return await this.model.findById(id).populate("obraSocial");
    }

    async obtenerTodos() {
        return await this.model.find().populate("obraSocial");
    }

    async save(plan) {
        const planCreado = new this.model({
            nombre: plan.nombre,
            obraSocial: plan.obraSocialId,
        });

        return await planCreado.save();
    }
}
