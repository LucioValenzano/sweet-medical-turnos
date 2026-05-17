// import { MedicoModel } from ""; // poner ruta del mdelo

class MedicoRepository {
    constructor() {
        this.model = [];
    }

    async findAll() {
        return await this.model.find();
    }

    async findById(id) {
        return await this.model.findById(id);
    }

    async save(datosMedico) {
        const medico = new this.model(datosMedico);
        return await medico.save();
    }

    async update(id, datos) {
        return await this.model.findByIdAndUpdate(id, datos, { returnDocument: "after" });
    }

    // especialidades

    async agregarEspecialidad(medicoId, especialidad) {
        return await this.model.findByIdAndUpdate( medicoId,
            { $push: { especialidades: especialidad } }, { returnDocument: "after" });
    }

    async actualizarEspecialidad(medicoId, especialidadId, datos) {
        return await this.model.findOneAndUpdate(
            { _id: medicoId, "especialidades._id": especialidadId },
            {
                $set: {
                "especialidades.$.duracionTurnoEnMins": datos.duracionTurnoEnMins,
                "especialidades.$.costoConsulta": datos.costoConsulta,
                },
            }, { new: true });
    }

    async eliminarEspecialidad(medicoId, especialidadId) {
        return await this.model.findByIdAndUpdate( medicoId,
        { $pull: { especialidades: { _id: especialidadId } } }, { returnDocument: "after" });
    }

    // practicas

    async agregarPractica(medicoId, practica) {
        return await this.model.findByIdAndUpdate( medicoId,
            { $push: { practicas: practica } }, { returnDocument: "after" });
    }

    async actualizarPractica(medicoId, practicaId, datos) {
        return await this.model.findOneAndUpdate(
            { _id: medicoId, "practicas._id": practicaId },
            {
                $set: {
                "practicas.$.duracionTurnoEnMins": datos.duracionTurnoEnMins,
                "practicas.$.costo": datos.costo,
                },
            }, { returnDocument: "after" });
    }

    async eliminarPractica(medicoId, practicaId) {
        return await this.model.findByIdAndUpdate( medicoId,
            { $pull: { practicas: { _id: practicaId } } }, { returnDocument: "after" });
    }
}

export default new MedicoRepository();