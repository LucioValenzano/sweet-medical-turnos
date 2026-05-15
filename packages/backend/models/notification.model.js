import mongoose from "mongoose";

const { Schema, model } = mongoose;

const usuarioNotificacionSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    nombreUsuario: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  { _id: false },
);

const notificationSchema = new Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },
    destinatario: {
      type: usuarioNotificacionSchema,
      required: true,
    },
    remitente: {
      type: usuarioNotificacionSchema,
      required: true,
      default: {
        nombreUsuario: "system@sweetmedical.com",
        email: "system@sweetmedical.com",
      },
    },
    mensaje: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    fechaHoraCreacion: {
      type: Date,
      default: Date.now,
      required: true,
    },
    fechaHoraLeida: {
      type: Date,
      default: null,
    },
    leida: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "notifications",
  },
);

notificationSchema.index({ "destinatario.id": 1, leida: 1, fechaHoraCreacion: -1 });

notificationSchema.pre("save", function syncReadTimestamp(next) {
  if (this.leida && !this.fechaHoraLeida) {
    this.fechaHoraLeida = new Date();
  }

  if (!this.leida) {
    this.fechaHoraLeida = null;
  }

  next();
});

export const NotificationModel =
  mongoose.models.Notification || model("Notification", notificationSchema);

export { notificationSchema };
