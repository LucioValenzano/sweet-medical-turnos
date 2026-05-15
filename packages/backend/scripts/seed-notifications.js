import "dotenv/config";
import { MongoDBClient } from "../config/database.js";
import { NotificationModel } from "../models/notification.model.js";

const demoNotifications = [
  {
    id: 1,
    destinatario: {
      id: "demo-user-1",
      nombreUsuario: "demo-user-1",
    },
    remitente: {
      id: "system@sweetmedical.com",
      nombreUsuario: "system@sweetmedical.com",
      email: "system@sweetmedical.com",
    },
    mensaje: "Tu turno fue confirmado para el 20/05/2026 a las 09:00.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    id: 2,
    destinatario: {
      id: "demo-user-1",
      nombreUsuario: "demo-user-1",
    },
    remitente: {
      id: "system@sweetmedical.com",
      nombreUsuario: "system@sweetmedical.com",
      email: "system@sweetmedical.com",
    },
    mensaje: "Recordatorio: tenes un turno pendiente de confirmacion.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    id: 3,
    destinatario: {
      id: "demo-user-1",
      nombreUsuario: "demo-user-1",
    },
    remitente: {
      id: "system@sweetmedical.com",
      nombreUsuario: "system@sweetmedical.com",
      email: "system@sweetmedical.com",
    },
    mensaje: "Tu orden medica ya esta disponible para descargar.",
    leida: true,
    fechaHoraLeida: new Date("2026-05-12T18:15:00.000Z"),
  },
  {
    id: 4,
    destinatario: {
      id: "demo-user-2",
      nombreUsuario: "demo-user-2",
    },
    remitente: {
      id: "system@sweetmedical.com",
      nombreUsuario: "system@sweetmedical.com",
      email: "system@sweetmedical.com",
    },
    mensaje: "Se cancelo tu turno del 21/05/2026.",
    leida: false,
    fechaHoraLeida: null,
  },
  {
    id: 5,
    destinatario: {
      id: "demo-user-2",
      nombreUsuario: "demo-user-2",
    },
    remitente: {
      id: "system@sweetmedical.com",
      nombreUsuario: "system@sweetmedical.com",
      email: "system@sweetmedical.com",
    },
    mensaje: "Tu consulta fue reprogramada para el 22/05/2026 a las 11:30.",
    leida: true,
    fechaHoraLeida: new Date("2026-05-13T09:30:00.000Z"),
  },
];

async function seedNotifications() {
  await MongoDBClient.connect();

  await NotificationModel.deleteMany({
    "destinatario.id": { $in: ["demo-user-1", "demo-user-2"] },
  });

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
