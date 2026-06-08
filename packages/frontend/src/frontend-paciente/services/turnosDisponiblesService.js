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

function mapearTurnoDisponible(turno, servicioSeleccionado) {
  const fechaHora = turno.fechaHora ?? "";
  const [fecha, horaCompleta] = fechaHora.split(", ");
  const hora = horaCompleta?.slice(0, 5) || "-";
  const [dia, mes] = (fecha || "").split("/");
  const meses = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const mesNombre = meses[parseInt(mes, 10) - 1] ?? "-";

  return {
    id: turno.id,
    dia: dia || "-",
    mes: mesNombre,
    hora,
    fechaHoraRaw: fechaHora,
    medico: turno.medico?.nombre || "-",
    medicoId: turno.medico?.id,
    matricula: turno.medico?.matricula || "-",
    servicio: servicioSeleccionado?.nombre || "-",
    tipoServicio: servicioSeleccionado?.tipo || "-",
    servicioObj: servicioSeleccionado,
    sede: turno.sede?.nombre || "-",
    direccionSede: turno.sede?.direccion || "",
    costo: turno.costo ?? null,
    montoPaciente: turno.montoPaciente ?? turno.costo ?? null,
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
      throw new Error("No se encontró obra social o plan del paciente.");
    }

    const params = new URLSearchParams({
      obraSocialId,
      planId,
      numeroPagina,
      limitePorPagina,
      ordenarPor: "fecha",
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
      body: JSON.stringify({ pacienteId, servicio }),
    });
  },
};