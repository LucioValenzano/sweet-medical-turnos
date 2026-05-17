import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { NotificationModel, UsuarioNotificacionModel } from "../models/notification.model.js";

const notificationIds = {
  user1Unread1: new mongoose.Types.ObjectId("6817a0010000000000000201"),
  user1Unread2: new mongoose.Types.ObjectId("6817a0010000000000000202"),
  user1Read1: new mongoose.Types.ObjectId("6817a0010000000000000203"),
  user2Unread1: new mongoose.Types.ObjectId("6817a0010000000000000204"),
  user2Read1: new mongoose.Types.ObjectId("6817a0010000000000000205"),
};

const demoNotifications = [
  {
    _id: notificationIds.user1Unread1,
    id: 1,
    destinatario: "demo-user-1",
    remitente: "system@sweetmedical.com",
    mensaje: "Tu turno fue confirmado para el 20/05/2026 a las 09:00.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.user1Unread2,
    id: 2,
    destinatario: "demo-user-1",
    remitente: "system@sweetmedical.com",
    mensaje: "Recordatorio: tenes un turno pendiente de confirmacion.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.user1Read1,
    id: 3,
    destinatario: "demo-user-1",
    remitente: "system@sweetmedical.com",
    mensaje: "Tu orden medica ya esta disponible para descargar.",
    leida: true,
    fechaHoraLeida: new Date("2026-05-12T18:15:00.000Z"),
  },
  {
    _id: notificationIds.user2Unread1,
    id: 4,
    destinatario: "demo-user-2",
    remitente: "system@sweetmedical.com",
    mensaje: "Se cancelo tu turno del 21/05/2026.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.user2Read1,
    id: 5,
    destinatario: "demo-user-2",
    remitente: "system@sweetmedical.com",
    mensaje: "Tu consulta fue reprogramada para el 22/05/2026 a las 11:30.",
    leida: true,
    fechaHoraLeida: new Date("2026-05-13T09:30:00.000Z"),
  },
];

const demoUsuarios = [
  {
    _id: "demo-user-1",
    nombreUsuario: "demo-user-1",
  },
  {
    _id: "demo-user-2",
    nombreUsuario: "demo-user-2",
  },
  {
    _id: "system@sweetmedical.com",
    nombreUsuario: "system@sweetmedical.com",
    email: "system@sweetmedical.com",
  },
];

async function seedNotifications() {
  await MongoDBClient.connect();

  await NotificationModel.deleteMany({
    $or: [
      { destinatario: { $in: ["demo-user-1", "demo-user-2"] } },
      { _id: { $in: Object.values(notificationIds) } },
      { id: { $in: demoNotifications.map((notification) => notification.id) } },
    ],
  });
  await UsuarioNotificacionModel.deleteMany({
    _id: { $in: ["demo-user-1", "demo-user-2", "system@sweetmedical.com"] },
  });

  await UsuarioNotificacionModel.insertMany(demoUsuarios);
  await NotificationModel.insertMany(demoNotifications);

  console.log("Notificaciones demo insertadas:");
  console.log("- demo-user-1: 2 sin leer, 1 leida");
  console.log("- demo-user-2: 1 sin leer, 1 leida");
}

seedNotifications()
  .catch((error) => {
    console.error("Error al cargar notificaciones demo:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await NotificationModel.db.close();
  });
