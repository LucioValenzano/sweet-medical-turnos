import { ObraSocialModel } from "../models/obraSocial.model.js";

export class ObraSocialRepository {
    constructor({ model = ObraSocialModel } = {}) {
        this.model = model;
    }

    async obtenerPorId(id) {
        return await this.model.findById(id).populate("planes");
    }

    async obtenerPorNombre(nombre) {
        return await this.model.findOne({ nombre }).populate("planes");
    }

    async asegurarPorNombre(nombre) {
        return await this.model.findOneAndUpdate(
            { nombre },
            { $setOnInsert: { nombre } },
            { upsert: true, returnDocument: "after", setDefaultsOnInsert: true, runValidators: true },
        ).populate("planes");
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

    async actualizar(id, datos) {
        return await this.model.findByIdAndUpdate(
            id,
            datos,
            { returnDocument: "after", runValidators: true },
        ).populate("planes");
    }

    async eliminar(id) {
        return await this.model.findByIdAndDelete(id).populate("planes");
    }

    async quitarPlan(obraSocialId, planId) {
        return await this.model.findByIdAndUpdate(
            obraSocialId,
            { $pull: { planes: planId } },
            { returnDocument: "after", runValidators: true },
        ).populate("planes");
    }
}
