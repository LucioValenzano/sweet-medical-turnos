import { apiRequest } from "./api";
import { authService } from "./authService";

function mapearCobertura(tipo) {
  const mapa = {
    TOTAL: "Cobertura total",
    PARCIAL: "Cobertura parcial",
    NO_CUBIERTA: "Sin cobertura",
  };
  return mapa[tipo] ?? tipo;
}

function normalizarServicioParaReserva(servicio) {
  if (!servicio) {
    return null;
  }

  if (servicio.tipo === "PRACTICA") {
    return {
      codigo: servicio.codigo,
      nombre: servicio.nombre,
    };
  }

  return {
    nombre: servicio.nombre,
  };
}

function formatearFechaHora(fechaHoraRaw) {
  const fecha = new Date(fechaHoraRaw);

  if (Number.isNaN(fecha.getTime())) {
    return {
      dia: "-",
      mes: "-",
      hora: "-",
      fechaCorta: fechaHoraRaw || "-",
      diaSemana: "",
    };
  }

  const partesFecha = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "short",
    weekday: "short",
  }).formatToParts(fecha);

  const dia = partesFecha.find((parte) => parte.type === "day")?.value ?? "-";
  const mes = (partesFecha.find((parte) => parte.type === "month")?.value ?? "-")
    .replace(".", "")
    .toUpperCase();
  const diaSemana = (partesFecha.find((parte) => parte.type === "weekday")?.value ?? "")
    .replace(".", "");
  const hora = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(fecha);

  return {
    dia,
    mes,
    hora,
    fechaCorta: `${diaSemana} ${dia} ${mes.toLowerCase()}`,
    diaSemana,
  };
}

function mapearTurnoDisponible(turno, servicioSeleccionado) {
  const fechaHora = turno.fechaHora ?? turno.fechaHoraRaw ?? "";
  const fechaFormateada = formatearFechaHora(fechaHora);
  const medico = turno.medico ?? { nombre: turno.profesional ?? "-" };
  const sede = typeof turno.sede === "object"
    ? turno.sede
    : { nombre: turno.sede ?? "-" };
  const servicioNombre = servicioSeleccionado?.nombre
    || turno.especialidad
    || turno.practica
    || "-";
  const tipoServicio = servicioSeleccionado?.tipo
    || (turno.practica ? "PRACTICA" : turno.especialidad ? "ESPECIALIDAD" : "-");
  const costo = turno.costo ?? null;
  const montoPaciente = turno.montoPaciente ?? turno.costoPaciente ?? costo;

  return {
    id: turno.id,
    dia: fechaFormateada.dia,
    mes: fechaFormateada.mes,
    hora: fechaFormateada.hora,
    fechaCorta: fechaFormateada.fechaCorta,
    diaSemana: fechaFormateada.diaSemana,
    fechaHoraRaw: fechaHora,
    medico: medico.nombre || "-",
    medicoId: medico.id,
    matricula: medico.matricula || "-",
    servicio: servicioNombre,
    tipoServicio,
    servicioObj: servicioSeleccionado,
    sede: sede.nombre || "-",
    direccionSede: sede.direccion || "",
    costo,
    montoPaciente,
    cobertura: turno.cobertura ?? "NO_CUBIERTA",
    coberturaNombre: mapearCobertura(turno.cobertura ?? "NO_CUBIERTA"),
    estado: turno.estado,
  };
}

function ordenarPorCosto(turnos, direccion) {
  return [...turnos].sort((a, b) => {
    const ca = a.montoPaciente, cb = b.montoPaciente;
    if (ca === null && cb === null) return 0;
    if (ca === null) return 1;
    if (cb === null) return -1;
    return direccion === "desc" ? cb - ca : ca - cb;
  });
}

export const turnosDisponiblesService = {
  buscar: async ({
    numeroPagina = 1,
    limitePorPagina = 10,
    servicioSeleccionado = null,
    medicoNombre = "",
    sede = "",
    fechaDesde = "",
    fechaHasta = "",
    ordenarPor = "fecha",
    direccion = "asc",
  } = {}) => {
    if (!servicioSeleccionado) {
      throw new Error("Seleccioná una especialidad o práctica para buscar.");
    }

    const obraSocialId = authService.getObraSocialId();
    const planId = authService.getPlanId();
    if (!obraSocialId || !planId) {
      throw new Error("No se pudo cargar la cobertura del paciente. Volvé a intentar en unos segundos.");
    }

    const params = new URLSearchParams({
      obraSocialId,
      planId,
      numeroPagina,
      limitePorPagina,
      ordenarPor,
      direccion,
    });

    if (servicioSeleccionado.tipo === "ESPECIALIDAD") {
      params.append("especialidad", servicioSeleccionado.nombre);
    } else {
      params.append("practica", servicioSeleccionado.nombre);
    }

    if (medicoNombre.trim()) params.append("medico", medicoNombre.trim());
    if (sede) params.append("sede", sede);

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
    const turnos = (response.data || []).map((t) =>
      mapearTurnoDisponible(t, servicioSeleccionado)
    );

    const totalTurnos = response.paginacion?.totalTurnos ?? turnos.length;
    const totalPaginas = Math.ceil(totalTurnos / limitePorPagina) || 0;

    return {
      turnos: ordenarPor === "costo" ? ordenarPorCosto(turnos, direccion) : turnos,
      paginacion: { totalTurnos, totalPaginas, numeroPagina, limitePorPagina },
    };
  },

  reservar: async (turnoId, servicio) => {
    const pacienteId = authService.getPacienteId();
    return await apiRequest(`/turnos/${turnoId}/reservar`, {
      method: "PATCH",
      body: JSON.stringify({
        pacienteId,
        servicio: normalizarServicioParaReserva(servicio),
      }),
    });
  },
};
