import mongoose from "mongoose";

const { Schema, model } = mongoose;

const obraSocialSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 120,
    },
    planes: [
      {
        type: Schema.Types.ObjectId,
        ref: "Plan",
      },
    ],
  },
  {
    versionKey: false,
    collection: "obras_sociales",
    timestamps: true,
  },
);

export const ObraSocialModel =
  mongoose.models.ObraSocial || model("ObraSocial", obraSocialSchema);

export { obraSocialSchema };
