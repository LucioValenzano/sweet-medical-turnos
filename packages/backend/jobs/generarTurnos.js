import { turnoService } from "../services/turno.service.js";
import medicoService from "../services/medico.service.js";

async function generarTurnos() {
  console.log(`[${new Date().toISOString()}] Iniciando generación de turnos...`);

  const medicos = await medicoService.buscarMedicos();

  if (medicos.length === 0) {
    console.log("No hay médicos registrados. Finalizando.");
    return;
  }

  for (const medico of medicos) {
    const medicoId = String(medico._id ?? medico.id);

    try {
      const turnos = await turnoService.generarTurnosDisponibles(medicoId, 30, 30);
      console.log(`Turnos generados para ${medico.nombre} (${medicoId}): ${turnos.length}`);
    } catch (error) {
      console.error(`Error generando turnos para ${medico.nombre} (${medicoId}):`, error.message);
    }
  }

  console.log(`[${new Date().toISOString()}] Generación de turnos finalizada.`);
}

generarTurnos();
