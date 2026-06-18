import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { NotificationModel, UsuarioNotificacionModel } from "../models/notification.model.js";

const usuarios = {
  medicoDemo: {
    _id: "6a0a75da71c6f36a6bf9d2e0",
    nombreUsuario: "Dr. Juan Perez",
    email: "jperez@sweetmedical.com",
  },
  pacienteDemo: {
    _id: "6817a0010000000000000022",
    nombreUsuario: "Paciente Demo Dos",
    email: "paciente.demo.2@sweetmedical.com",
  },
  sistema: {
    _id: "system@sweetmedical.com",
    nombreUsuario: "Sistema Sweet Medical",
    email: "system@sweetmedical.com",
  },
};

const notificationIds = {
  medicoUnread1: new mongoose.Types.ObjectId("6817a0010000000000000301"),
  medicoUnread2: new mongoose.Types.ObjectId("6817a0010000000000000302"),
  medicoRead1: new mongoose.Types.ObjectId("6817a0010000000000000303"),
  medicoRead2: new mongoose.Types.ObjectId("6817a0010000000000000304"),
  pacienteUnread1: new mongoose.Types.ObjectId("6817a0010000000000000305"),
  pacienteUnread2: new mongoose.Types.ObjectId("6817a0010000000000000306"),
  pacienteRead1: new mongoose.Types.ObjectId("6817a0010000000000000307"),
  pacienteRead2: new mongoose.Types.ObjectId("6817a0010000000000000308"),
};

const demoNotifications = [
  {
    _id: notificationIds.medicoUnread1,
    id: 101,
    destinatario: usuarios.medicoDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Se confirmo el turno de Paciente Demo Dos para Cardiologia el 20/06/2026 a las 09:00 en Sede Centro.",
    leida: false,
    fechaHoraCreacion: new Date("2026-06-18T11:15:00.000Z"),
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.medicoUnread2,
    id: 102,
    destinatario: usuarios.medicoDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Se reservo un nuevo turno para Ecografia el 21/06/2026 a las 10:30 en Sede Centro.",
    leida: false,
    fechaHoraCreacion: new Date("2026-06-18T09:45:00.000Z"),
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.medicoRead1,
    id: 103,
    destinatario: usuarios.medicoDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Se cancelo el turno de Ricardo Lopez del 17/06/2026 por solicitud del paciente.",
    leida: true,
    fechaHoraCreacion: new Date("2026-06-17T16:20:00.000Z"),
    fechaHoraLeida: new Date("2026-06-17T17:10:00.000Z"),
  },
  {
    _id: notificationIds.medicoRead2,
    id: 104,
    destinatario: usuarios.medicoDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Recordatorio: tenes agenda disponible para publicar turnos de la proxima semana.",
    leida: true,
    fechaHoraCreacion: new Date("2026-06-16T13:00:00.000Z"),
    fechaHoraLeida: new Date("2026-06-16T13:25:00.000Z"),
  },
  {
    _id: notificationIds.pacienteUnread1,
    id: 105,
    destinatario: usuarios.pacienteDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Tu turno para Cardiologia fue confirmado para el 20/06/2026 a las 09:00 en Sede Centro.",
    leida: false,
    fechaHoraCreacion: new Date("2026-06-18T10:00:00.000Z"),
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.pacienteUnread2,
    id: 106,
    destinatario: usuarios.pacienteDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Recordatorio: tenes un turno pendiente para Ecografia el 21/06/2026 a las 10:30.",
    leida: false,
    fechaHoraCreacion: new Date("2026-06-18T08:30:00.000Z"),
    fechaHoraLeida: null,
  },
  {
    _id: notificationIds.pacienteRead1,
    id: 107,
    destinatario: usuarios.pacienteDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Se registro correctamente la cancelacion de tu turno del 14/06/2026.",
    leida: true,
    fechaHoraCreacion: new Date("2026-06-14T14:00:00.000Z"),
    fechaHoraLeida: new Date("2026-06-14T14:05:00.000Z"),
  },
  {
    _id: notificationIds.pacienteRead2,
    id: 108,
    destinatario: usuarios.pacienteDemo._id,
    remitente: usuarios.sistema._id,
    mensaje: "Tu consulta fue reprogramada para el 22/06/2026 a las 11:30 en Sede Centro.",
    leida: true,
    fechaHoraCreacion: new Date("2026-06-13T09:30:00.000Z"),
    fechaHoraLeida: new Date("2026-06-13T09:45:00.000Z"),
  },
];

const demoUsuarios = Object.values(usuarios);

async function seedNotifications() {
  await MongoDBClient.connect();

  const userIds = demoUsuarios.map((usuario) => usuario._id);
  const idsNumericos = demoNotifications.map((notification) => notification.id);
  const idsMongo = Object.values(notificationIds);

  await NotificationModel.deleteMany({
    $or: [
      { destinatario: { $in: userIds } },
      { _id: { $in: idsMongo } },
      { id: { $in: idsNumericos } },
    ],
  });

  await UsuarioNotificacionModel.deleteMany({
    _id: { $in: userIds },
  });

  await UsuarioNotificacionModel.insertMany(demoUsuarios);
  await NotificationModel.insertMany(demoNotifications);

  console.log("Notificaciones demo insertadas:");
  console.log(`- ${usuarios.medicoDemo.nombreUsuario}: 2 sin leer, 2 leidas`);
  console.log(`- ${usuarios.pacienteDemo.nombreUsuario}: 2 sin leer, 2 leidas`);
}

seedNotifications()
  .catch((error) => {
    console.error("Error al cargar notificaciones demo:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await NotificationModel.db.close();
  });
