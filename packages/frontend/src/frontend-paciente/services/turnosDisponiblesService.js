import { apiRequest } from "./api";
import { authService } from "./authService";
import { pacienteService } from "./pacienteService";

function mapearCobertura(tipo) {
  const mapa = {
    TOTAL: "Cobertura total",
    PARCIAL: "Cobertura parcial",
    NO_CUBIERTA: "Sin cobertura",
  };
  return mapa[tipo] ?? tipo;
}

function formatearFechaHora(fechaHora) {
  const fecha = new Date(fechaHora);

  if (Number.isNaN(fecha.getTime())) {
    return { fechaHoraRaw: String(fechaHora ?? ""), dia: "-", mes: "-", hora: "-" };
  }

  const fechaHoraRaw = fecha.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const dia = String(fecha.getDate()).padStart(2, "0");
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const mes = meses[fecha.getMonth()] ?? "-";
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Argentina/Buenos_Aires",
  });

  return { fechaHoraRaw, dia, mes, hora };
}

function mapearTurnoDisponible(turno) {
  const { fechaHoraRaw, dia, mes, hora } = formatearFechaHora(turno.fechaHora);
  const nombreEspecialidad =
    typeof turno.especialidad === "string"
      ? turno.especialidad
      : turno.especialidad?.nombre ?? null;
  const nombrePractica =
    typeof turno.practica === "string" ? turno.practica : turno.practica?.nombre ?? null;
  const montoPaciente = turno.costoPaciente ?? turno.montoPaciente ?? turno.costo ?? 0;
  const costo = turno.costo ?? montoPaciente;

  return {
    id: turno.id,
    dia,
    mes,
    hora,
    fechaHoraRaw,
    medico: turno.profesional || turno.medico?.nombre || "-",
    medicoId: turno.medico?.id,
    matricula: turno.medico?.matricula || "-",
    servicio: nombreEspecialidad || nombrePractica || "-",
    tipoServicio: nombrePractica ? "Práctica" : "Especialidad",
    sede: typeof turno.sede === "string" ? turno.sede : turno.sede?.nombre || "-",
    direccionSede: typeof turno.sede === "object" ? turno.sede?.direccion || "" : "",
    costo,
    montoPaciente,
    cobertura: turno.cobertura ?? "NO_CUBIERTA",
    coberturaNombre: mapearCobertura(turno.cobertura ?? "NO_CUBIERTA"),
    estado: turno.estado,
    especialidad: nombreEspecialidad ? { nombre: nombreEspecialidad } : null,
    practica: nombrePractica ? { nombre: nombrePractica } : null,
  };
}

async function resolverCoberturaPaciente() {
  let obraSocialId = authService.getObraSocialId();
  let planId = authService.getPlanId();

  if (!obraSocialId || !planId) {
    const paciente = await pacienteService.obtener();
    obraSocialId = paciente.obraSocial?.id;
    planId = paciente.plan?.id;
  }

  if (!obraSocialId || !planId) {
    throw new Error("No se encontró obra social o plan del paciente.");
  }

  return { obraSocialId, planId };
}

export const turnosDisponiblesService = {
  buscar: async ({
    numeroPagina = 1,
    limitePorPagina = 10,
    busqueda = "",
    sede = "",
    fechaDesde = "",
    fechaHasta = "",
    ordenarPor = "fecha",
    direccion = "asc",
  } = {}) => {
    const { obraSocialId, planId } = await resolverCoberturaPaciente();

    const params = new URLSearchParams({
      obraSocialId,
      planId,
      numeroPagina: String(numeroPagina),
      limitePorPagina: String(limitePorPagina),
      ordenarPor,
      direccion,
    });

    const termino = busqueda.trim().toLowerCase();

    if (sede) {
      params.append("sede", sede);
    }

    if (fechaDesde) {
      const desde = new Date(fechaDesde);
      desde.setHours(0, 0, 0, 0);
      params.append("fechaHoraDesde", desde.toISOString());
    } else {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      params.append("fechaHoraDesde", hoy.toISOString());
    }

    if (fechaHasta) {
      const hasta = new Date(fechaHasta);
      hasta.setHours(23, 59, 59, 999);
      params.append("fechaHoraHasta", hasta.toISOString());
    }

    const response = await apiRequest(`/turnos/disponibles?${params.toString()}`);
    let turnos = (response.data || []).map(mapearTurnoDisponible);

    if (termino) {
      turnos = turnos.filter(
        (turno) =>
          turno.medico.toLowerCase().includes(termino) ||
          turno.servicio.toLowerCase().includes(termino) ||
          turno.sede.toLowerCase().includes(termino),
      );
    }

    return {
      turnos,
      paginacion: response.paginacion,
    };
  },

  reservar: async (turnoId, servicio) => {
    const pacienteId = authService.getPacienteId();

    return await apiRequest(`/turnos/${turnoId}/reservar`, {
      method: "PATCH",
      body: JSON.stringify({ pacienteId, servicio }),
    });
  },
};
