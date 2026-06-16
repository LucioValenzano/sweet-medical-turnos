import mongoose from "mongoose";

const { Schema, model } = mongoose;

const pacienteSchema = new Schema(
  {
    usuario: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    dni: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 32,
      validate: {
        validator: (valor) => /^\d+$/.test(valor),
        message: "El DNI solo puede contener números.",
      },
    },
    nombre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    obraSocial: {
      type: Schema.Types.ObjectId,
      ref: "ObraSocial",
      required: true,
      index: true,
    },
    plan: {
      type: Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
      index: true,
    },
  },
  {
    versionKey: false,
    collection: "pacientes",
    timestamps: true,
  },
);

pacienteSchema.index({ obraSocial: 1, plan: 1 });

export const PacienteModel =
  mongoose.models.Paciente || model("Paciente", pacienteSchema);

export { pacienteSchema };
