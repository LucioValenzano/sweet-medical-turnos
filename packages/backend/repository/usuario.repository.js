import { UsuarioModel } from "../models/usuario.model.js";

export class UsuarioRepository {
  constructor({ model = UsuarioModel } = {}) {
    this.model = model;
  }

  async findByNombreUsuario(nombreUsuario) {
    return this.model.findOne({ nombreUsuario }).lean();
  }

  async findByMedicoId(medicoId) {
    return this.model.findOne({ medicoId }).lean();
  }

  async findByPacienteId(pacienteId) {
    return this.model.findOne({ pacienteId }).lean();
  }

  async findById(id) {
    return this.model.findById(id).lean();
  }

  async save(usuario) {
    const documento = new this.model(usuario);
    const guardado = await documento.save();
    return guardado.toObject();
  }

  async updateById(id, datos) {
    return this.model
      .findByIdAndUpdate(id, datos, { returnDocument: "after", runValidators: true })
      .lean();
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id).lean();
  }

  async deleteByMedicoId(medicoId) {
    return this.model.findOneAndDelete({ medicoId }).lean();
  }

  async deleteByPacienteId(pacienteId) {
    return this.model.findOneAndDelete({ pacienteId }).lean();
  }
}

export default new UsuarioRepository();
