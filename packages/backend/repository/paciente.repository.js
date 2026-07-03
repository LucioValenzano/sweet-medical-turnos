import { PacienteModel } from "../models/paciente.model.js";

export class PacienteRepository {
  constructor({ model = PacienteModel } = {}) {
    this.model = model;
  }

  async save(datosPaciente) {
    const paciente = new this.model(datosPaciente);
    return await paciente.save();
  }

  async obtenerPorId(id) {
    return await this.model
      .findById(id)
      .populate("obraSocial")
      .populate({
        path: "plan",
        populate: { path: "obraSocial" },
      });
  }

  async obtenerTodos() {
    return await this.model
      .find()
      .populate("obraSocial")
      .populate({
        path: "plan",
        populate: { path: "obraSocial" },
      });
  }

  async actualizar(id, datos) {
    return await this.model
      .findByIdAndUpdate(id, datos, { returnDocument: "after", runValidators: true })
      .populate("obraSocial")
      .populate({
        path: "plan",
        populate: { path: "obraSocial" },
      });
  }

  async eliminar(id) {
    return await this.model.findByIdAndDelete(id);
  }

  async contarPorObraSocial(obraSocialId) {
    return await this.model.countDocuments({ obraSocial: obraSocialId });
  }

  async contarPorPlan(planId) {
    return await this.model.countDocuments({ plan: planId });
  }
}
