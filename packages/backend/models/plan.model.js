import mongoose from "mongoose";

const { Schema, model } = mongoose;

const coberturaEspecialidadSchema = new Schema(
  {
    especialidad: {
      id: {
        type: String,
        required: true,
        trim: true,
      },
      nombre: {
        type: String,
        required: true,
        trim: true,
      },
    },
    nivel: {
      type: String,
      enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"],
      required: true,
    },
  },
  { _id: false },
);

const coberturaPracticaSchema = new Schema(
  {
    practica: {
      id: {
        type: String,
        required: true,
        trim: true,
      },
      codigo: {
        type: String,
        required: true,
        trim: true,
      },
      nombre: {
        type: String,
        required: true,
        trim: true,
      },
    },
    nivel: {
      type: String,
      enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"],
      required: true,
    },
  },
  { _id: false },
);

const planSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    obraSocial: {
      type: Schema.Types.ObjectId,
      ref: "ObraSocial",
      required: true,
      index: true,
    },
    coberturasEspecialidad: {
      type: [coberturaEspecialidadSchema],
      default: [],
    },
    coberturasPractica: {
      type: [coberturaPracticaSchema],
      default: [],
    },
  },
  {
    versionKey: false,
    collection: "planes",
    timestamps: true,
  },
);

planSchema.index({ nombre: 1, obraSocial: 1 }, { unique: true });

export const PlanModel = mongoose.models.Plan || model("Plan", planSchema);

export { planSchema };
