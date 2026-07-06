import { PlanModel } from "../models/plan.model.js";

export class PlanRepository {
    constructor({ model = PlanModel } = {}) {
        this.model = model;
    }

    async obtenerPorId(id) {
        return await this.model.findById(id).populate("obraSocial");
    }

    async obtenerPorNombreYObraSocial(nombre, obraSocialId) {
        return await this.model.findOne({ nombre, obraSocial: obraSocialId }).populate("obraSocial");
    }

    async asegurarPorNombreYObraSocial(nombre, obraSocialId) {
        return await this.model.findOneAndUpdate(
            { nombre, obraSocial: obraSocialId },
            {
                $setOnInsert: {
                    nombre,
                    obraSocial: obraSocialId,
                    coberturasEspecialidad: [],
                    coberturasPractica: [],
                },
            },
            { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true },
        ).populate("obraSocial");
    }

    async obtenerTodos() {
        return await this.model.find().populate("obraSocial");
    }

    async save(plan) {
        const planCreado = new this.model({
            nombre: plan.nombre,
            obraSocial: plan.obraSocialId,
            coberturasEspecialidad: plan.coberturasEspecialidad ?? [],
            coberturasPractica: plan.coberturasPractica ?? [],
        });

        return await planCreado.save();
    }

    async actualizar(id, datos) {
        return await this.model.findByIdAndUpdate(
            id,
            datos,
            { returnDocument: "after", runValidators: true },
        ).populate("obraSocial");
    }

    async eliminar(id) {
        return await this.model.findByIdAndDelete(id).populate("obraSocial");
    }

    async obtenerPorObraSocial(obraSocialId) {
        return await this.model.find({ obraSocial: obraSocialId });
    }
}
