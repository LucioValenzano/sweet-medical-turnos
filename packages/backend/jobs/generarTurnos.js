import { turnoService } from "../services/turno.service.js";
import medicoService from "../services/medico.service.js";

async function generarTurnos() {
  console.log(`[${new Date().toISOString()}] Iniciando generación de turnos...`);

  const medicos = medicoService.buscarMedicos();

  if (medicos.length === 0) {
    console.log("No hay médicos registrados. Finalizando.");
    return;
  }

  for (const medico of medicos) {
    try {
      turnoService.generarTurnosDisponibles(medico.id, 30, 30);
      console.log(`Turnos generados para ${medico.nombre} (${medico.id})`);
    } catch (error) {
      console.error(`Error generando turnos para ${medico.nombre} (${medico.id}):`, error.message);
    }
  }

  console.log(`[${new Date().toISOString()}] Generación de turnos finalizada.`);
}

generarTurnos();