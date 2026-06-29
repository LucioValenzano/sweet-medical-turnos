import { apiRequest } from "./api";
import { authService } from "./authService";

function parseFechaHora(fechaHoraRaw) {
  const date = new Date(fechaHoraRaw);

  if (Number.isNaN(date.getTime())) {
    return { fecha: String(fechaHoraRaw ?? ""), hora: "-" };
  }

  return {
    fecha: date.toISOString().slice(0, 10),
    hora: date.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  };
}

function mapearEstadoUi(turno) {
  if (turno.estado === "CANCELADO") {
    return "cancelado";
  }

  if (turno.estado === "REALIZADO") {
    return "pasado";
  }

  const date = new Date(turno.fechaHora);
  const ahora = new Date();

  if (["RESERVADO", "CONFIRMADO"].includes(turno.estado)) {
    return date > ahora ? "futuro" : "pasado";
  }

  return "pasado";
}

export function mapearTurnoHistorial(turno) {
  const { fecha, hora } = parseFechaHora(turno.fechaHora);

  return {
    id: turno.id,
    profesional: turno.medico?.nombre ?? "Profesional",
    especialidad: turno.especialidad?.nombre ?? turno.practica?.nombre ?? "Consulta",
    sede: turno.sede?.nombre ?? "-",
    fecha,
    hora,
    estado: mapearEstadoUi(turno),
    estadoBackend: turno.estado,
  };
}

export async function obtenerTurnosPaciente() {
  const response = await apiRequest("/turnos/historial?numeroPagina=1&limitePorPagina=50");
  const turnos = response?.data ?? [];

  return turnos.map(mapearTurnoHistorial);
}

export async function cancelarTurnoPaciente(turnoId, motivo = "Cancelado por el paciente") {
  const pacienteId = authService.getPacienteId();

  const response = await apiRequest(`/turnos/${turnoId}/cancelar`, {
    method: "PATCH",
    body: JSON.stringify({ pacienteId, motivo }),
  });

  return mapearTurnoHistorial(response);
}
