import { ObraSocialModel } from "../models/obraSocial.model.js";

export class ObraSocialRepository {
    constructor({ model = ObraSocialModel } = {}) {
        this.model = model;
    }

    async obtenerPorId(id) {
        return await this.model.findById(id).populate("planes");
    }

    async obtenerTodas() {
        return await this.model.find().populate("planes");
    }

    async save(obraSocial) {
        const obraSocialCreada = new this.model({
            nombre: obraSocial.nombre,
        });

        return await obraSocialCreada.save();
    }

    async agregarPlan(obraSocialId, planId) {
        return await this.model.findByIdAndUpdate(
            obraSocialId,
            { $addToSet: { planes: planId } },
            { returnDocument: "after", runValidators: true },
        ).populate("planes");
    }
}
