import mongoose from "mongoose";
import { ROLES_VALIDOS } from "../domain/enums/RolUsuario.js";

const { Schema, model } = mongoose;

const usuarioSchema = new Schema(
  {
    nombreUsuario: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    roles: {
      type: [String],
      enum: ROLES_VALIDOS,
      required: true,
      validate: {
        validator: (roles) => Array.isArray(roles) && roles.length > 0,
        message: "El usuario debe tener al menos un rol",
      },
    },
    pacienteId: {
      type: Schema.Types.ObjectId,
      ref: "Paciente",
      default: null,
    },
    medicoId: {
      type: Schema.Types.ObjectId,
      ref: "Medico",
      default: null,
    },
  },
  {
    versionKey: false,
    collection: "usuarios",
    timestamps: true,
  },
);

export const UsuarioModel =
  mongoose.models.Usuario || model("Usuario", usuarioSchema);

export { usuarioSchema };
