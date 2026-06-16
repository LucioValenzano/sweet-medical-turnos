import { MedicoModel } from "../models/medico.model.js";

export class MedicoRepository {
    constructor({ model = MedicoModel } = {}) {
        this.model = model;
    }

    async findAll() {
        return await this.model.find().lean();
    }

    async findById(id) {
        return await this.model.findById(id).lean();
    }

    async save(datosMedico) {
        const medico = new this.model(datosMedico);

        const medicoGuardado = await medico.save();

        return medicoGuardado.toObject();
    }

    async update(id, datos) {
        return await this.model.findByIdAndUpdate(
            id,
            datos,
            { new: true, lean: true }
        );
    }

    async deleteById(id) {
        return await this.model.findByIdAndDelete(id).lean();
    }

    // especialidades

    async agregarEspecialidad(medicoId, especialidad) {
        return await this.model.findByIdAndUpdate(
            medicoId,
            { $push: { especialidades: especialidad } },
            { new: true, lean: true }
        );
    }

    async actualizarEspecialidad(medicoId, especialidadId, datos) {
        return await this.model.findOneAndUpdate(
            {
                _id: medicoId,
                "especialidades._id": especialidadId
            },
            {
                $set: {
                    "especialidades.$.duracionTurnoEnMins": datos.duracionTurnoEnMins,
                    "especialidades.$.costoConsulta": datos.costoConsulta,
                },
            },
            { new: true, lean: true }
        );
    }

    async eliminarEspecialidad(medicoId, especialidadId) {
        return await this.model.findByIdAndUpdate(
            medicoId,
            { $pull: { especialidades: { _id: especialidadId } } },
            { new: true, lean: true }
        );
    }

    // practicas

    async agregarPractica(medicoId, practica) {
        return await this.model.findByIdAndUpdate(
            medicoId,
            { $push: { practicas: practica } },
            { new: true, lean: true }
        );
    }

    async actualizarPractica(medicoId, practicaId, datos) {
        return await this.model.findOneAndUpdate(
            {
                _id: medicoId,
                "practicas._id": practicaId
            },
            {
                $set: {
                    "practicas.$.duracionTurnoEnMins": datos.duracionTurnoEnMins,
                    "practicas.$.costo": datos.costo,
                },
            },
            { new: true, lean: true }
        );
    }

    async eliminarPractica(medicoId, practicaId) {
        return await this.model.findByIdAndUpdate(
            medicoId,
            { $pull: { practicas: { _id: practicaId } } },
            { new: true, lean: true }
        );
    }
}

export default new MedicoRepository();