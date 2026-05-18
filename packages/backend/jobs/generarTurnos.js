import mongoose from "mongoose";
import dotenv from "dotenv";
import { turnoService } from "../services/turno.service.js";
import medicoService from "../services/medico.service.js";
import { LogCronModel } from "../models/logCron.model.js";

dotenv.config();

await mongoose.connect(
  `${process.env.MONGODB_URI}/${process.env.MONGODB_DB_NAME}`
);

console.log("MongoDB conectado en cronjob generarTurnos.js");

async function generarTurnos() {
  console.log(
    `[${new Date().toISOString()}] Iniciando generación de turnos...`
  );

  await LogCronModel.create({
    nivel: "INFO",
    mensaje: "Inicio generación de turnos",
  });

  const medicos = await medicoService.buscarMedicos();

  if (medicos.length === 0) {
    console.log("No hay médicos registrados. Finalizando.");

    await LogCronModel.create({
      nivel: "INFO",
      mensaje: "No hay médicos registrados",
    });

    return;
  }

  for (const medico of medicos) {
    const medicoId = String(medico._id ?? medico.id);

    try {
      const turnos = await turnoService.generarTurnosDisponibles(medicoId, 30, 30);

      console.log(
        `Turnos generados para ${medico.nombre} (${medicoId}): ${turnos.length}`
      );

      await LogCronModel.create({
        nivel: "INFO",
        mensaje: "Turnos generados correctamente",
        medicoId,
        detalle: `${turnos.length} turnos generados`,
      });
    } catch (error) {
      console.error(`Error generando turnos para ${medico.nombre} (${medicoId}):`, error.message);

      await LogCronModel.create({
        nivel: "ERROR",
        mensaje: "Error generando turnos",
        medicoId,
        detalle: error.message,
      });
    }
  }

  console.log(
    `[${new Date().toISOString()}] Generación de turnos finalizada.`
  );

  await LogCronModel.create({
    nivel: "INFO",
    mensaje: "Generación de turnos finalizada",
  });
}

generarTurnos();