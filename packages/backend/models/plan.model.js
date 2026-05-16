import mongoose from "mongoose";

const { Schema, model } = mongoose;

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
