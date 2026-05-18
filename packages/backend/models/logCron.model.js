import mongoose from "mongoose";

const logCronSchema = new mongoose.Schema(
  {
    fecha: {
      type: Date,
      default: Date.now,
    },

    nivel: {
      type: String,
      enum: ["INFO", "ERROR"],
      required: true,
    },

    mensaje: {
      type: String,
      required: true,
    },

    medicoId: {
      type: String,
      default: null,
    },

    detalle: {
      type: String,
      default: null,
    },
  },
  {
    collection: "logsCron",
    versionKey: false,
  }
);

export const LogCronModel =
  mongoose.models.LogCron ||
  mongoose.model("LogCron", logCronSchema);