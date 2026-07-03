import mongoose from "mongoose";
import { UsuarioModel } from "../models/usuario.model.js";

export class UsuarioRepository {
  constructor({ model = UsuarioModel } = {}) {
    this.model = model;
  }

  #toObjectId(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    return new mongoose.Types.ObjectId(String(id));
  }

  async findByNombreUsuario(nombreUsuario) {
    return this.model.findOne({ nombreUsuario }).lean();
  }

  async findByMedicoId(medicoId) {
    const objectId = this.#toObjectId(medicoId);
    if (!objectId) {
      return null;
    }

    return this.model.findOne({ medicoId: objectId }).lean();
  }

  async findByPacienteId(pacienteId) {
    const objectId = this.#toObjectId(pacienteId);
    if (!objectId) {
      return null;
    }

    return this.model.findOne({ pacienteId: objectId }).lean();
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
    const objectId = this.#toObjectId(medicoId);
    if (!objectId) {
      return null;
    }

    return this.model.findOneAndDelete({ medicoId: objectId }).lean();
  }

  async deleteByPacienteId(pacienteId) {
    const objectId = this.#toObjectId(pacienteId);
    if (!objectId) {
      return null;
    }

    return this.model.findOneAndDelete({ pacienteId: objectId }).lean();
  }
}

export default new UsuarioRepository();
