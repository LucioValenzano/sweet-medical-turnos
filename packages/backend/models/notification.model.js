import mongoose from "mongoose";

const { Schema, model } = mongoose;

const usuarioNotificacionSchema = new Schema(
  {
    _id: {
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
  {
    versionKey: false,
    collection: "usuarios_notificacion",
  },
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
      type: String,
      ref: "UsuarioNotificacion",
      required: true,
    },
    remitente: {
      type: String,
      ref: "UsuarioNotificacion",
      required: true,
      default: "system@sweetmedical.com",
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

notificationSchema.index({ destinatario: 1, leida: 1, fechaHoraCreacion: -1 });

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
export const UsuarioNotificacionModel =
  mongoose.models.UsuarioNotificacion ||
  model("UsuarioNotificacion", usuarioNotificacionSchema);

export { notificationSchema, usuarioNotificacionSchema };
