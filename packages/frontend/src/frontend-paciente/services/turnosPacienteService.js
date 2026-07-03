import { apiRequest } from "./api";
import { authService } from "./authService";

function toFechaIsoLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseFechaHora(fechaHoraRaw) {
  if (fechaHoraRaw == null || fechaHoraRaw === "") {
    return { fecha: "", hora: "-" };
  }

  const date = new Date(fechaHoraRaw);

  if (!Number.isNaN(date.getTime())) {
    return {
      fecha: toFechaIsoLocal(date),
      hora: date.toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    };
  }

  const localeMatch = String(fechaHoraRaw).match(
    /(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s*(\d{1,2}:\d{2}))?/,
  );

  if (localeMatch) {
    const [, day, month, year, hora = "-"] = localeMatch;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));

    if (!Number.isNaN(parsed.getTime())) {
      return {
        fecha: toFechaIsoLocal(parsed),
        hora,
      };
    }
  }

  return { fecha: "", hora: "-" };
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

function resolverTexto(valor) {
  return typeof valor === "string" && valor.trim() ? valor : null;
}

export function mapearTurnoHistorial(turno) {
  const { fecha, hora } = parseFechaHora(turno.fechaHora);

  return {
    id: turno.id,
    profesional:
      resolverTexto(turno.profesional) ??
      turno.medico?.nombre ??
      "Profesional",
    especialidad:
      resolverTexto(turno.especialidad) ??
      turno.especialidad?.nombre ??
      resolverTexto(turno.practica) ??
      turno.practica?.nombre ??
      "Consulta",
    sede: resolverTexto(turno.sede) ?? turno.sede?.nombre ?? "-",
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

  return mapearTurnoHistorial(response?.data ?? response);
}
