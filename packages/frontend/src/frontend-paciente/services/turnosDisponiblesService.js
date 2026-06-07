import { apiRequest } from "./api";
import { authService } from "./authService";

export const TIPO_BUSQUEDA = {
  ESPECIALIDAD: "especialidad",
  PRACTICA: "practica",
  MEDICO: "medico",
  LIBRE: "libre",
};

// turnos mockeados
const turnosMock = [
  {
    id: "1",
    dia: "15",
    mes: "jun",
    hora: "10:00",
    fechaHoraRaw: "15/06/2026, 10:00",
    medico: "Dr. Juan García",
    medicoId: "med-1",
    matricula: "MP12345",
    servicio: "Cardiología",
    tipoServicio: "Especialidad",
    sede: "Clínica Centro",
    direccionSede: "Av. Corrientes 1234",
    costo: 10000,
    montoPaciente: 0,
    cobertura: "TOTAL",
    coberturaNombre: "Cobertura total",
    estado: "DISPONIBLE",
    especialidad: { id: "esp-1", nombre: "Cardiología" },
    practica: null,
  },
  {
    id: "2",
    dia: "16",
    mes: "jun",
    hora: "14:30",
    fechaHoraRaw: "16/06/2026, 14:30",
    medico: "Dra. Ana López",
    medicoId: "med-2",
    matricula: "MP67890",
    servicio: "Electrocardiograma",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 8000,
    montoPaciente: 4000,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-1", nombre: "Electrocardiograma" },
  },
  {
    id: "3",
    dia: "17",
    mes: "jun",
    hora: "09:00",
    fechaHoraRaw: "17/06/2026, 09:00",
    medico: "Dr. Carlos Ruiz",
    medicoId: "med-3",
    matricula: "MP11111",
    servicio: "Pediatría",
    tipoServicio: "Especialidad",
    sede: "Clínica Belgrano",
    direccionSede: "Cabildo 567",
    costo: 12000,
    montoPaciente: 12000,
    cobertura: "NO_CUBIERTA",
    coberturaNombre: "Sin cobertura",
    estado: "DISPONIBLE",
    especialidad: { id: "esp-2", nombre: "Pediatría" },
    practica: null,
  },
  {
    id: "4",
    dia: "18",
    mes: "jun",
    hora: "11:00",
    fechaHoraRaw: "18/06/2026, 11:00",
    medico: "Dra. María Fernández",
    medicoId: "med-4",
    matricula: "MP22222",
    servicio: "Dermatología",
    tipoServicio: "Especialidad",
    sede: "Clínica Centro",
    direccionSede: "Av. Corrientes 1234",
    costo: 9000,
    montoPaciente: 0,
    cobertura: "TOTAL",
    coberturaNombre: "Cobertura total",
    estado: "DISPONIBLE",
    especialidad: { id: "esp-3", nombre: "Dermatología" },
    practica: null,
  },
  {
    id: "5",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },
  {
    id: "6",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },{
    id: "7",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },
  {
    id: "8",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },
  {
    id: "9",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },
  {
    id: "10",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },{
    id: "11",
    dia: "19",
    mes: "jun",
    hora: "16:00",
    fechaHoraRaw: "19/06/2026, 16:00",
    medico: "Dr. Roberto Sánchez",
    medicoId: "med-5",
    matricula: "MP33333",
    servicio: "Radiografía",
    tipoServicio: "Práctica",
    sede: "Clínica Palermo",
    direccionSede: "Thames 2345",
    costo: 15000,
    montoPaciente: 7500,
    cobertura: "PARCIAL",
    coberturaNombre: "Cobertura parcial",
    estado: "DISPONIBLE",
    especialidad: null,
    practica: { id: "prac-2", nombre: "Radiografía" },
  },
];

function mapearCobertura(tipo) {
  const mapa = {
    TOTAL: "Cobertura total",
    PARCIAL: "Cobertura parcial",
    NO_CUBIERTA: "Sin cobertura",
  };
  return mapa[tipo] ?? tipo;
}

function mapearTurnoDisponible(turno) {
  const fechaHora = turno.fechaHora ?? "";
  const [fecha, horaCompleta] = fechaHora.split(", ");
  const hora = horaCompleta?.slice(0, 5) || "-";

  const [dia, mes] = (fecha || "").split("/");
  const meses = [
    "ene","feb","mar","abr","may","jun",
    "jul","ago","sep","oct","nov","dic",
  ];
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
    servicio:
      turno.especialidad?.nombre ||
      turno.practica?.nombre ||
      "-",
    tipoServicio: turno.practica ? "Práctica" : "Especialidad",
    sede: turno.sede?.nombre || "-",
    direccionSede: turno.sede?.direccion || "",
    costo: turno.costo ?? 0,
    montoPaciente: turno.montoPaciente ?? turno.costo ?? 0,
    cobertura: turno.cobertura ?? "NO_CUBIERTA",
    coberturaNombre: mapearCobertura(turno.cobertura ?? "NO_CUBIERTA"),
    estado: turno.estado,
    especialidad: turno.especialidad ?? null,
    practica: turno.practica ?? null,
  };
}

export const turnosDisponiblesService = {
/*   buscar: async ({
    numeroPagina = 1,
    limitePorPagina = 10,
    busqueda = "",
    sede = "",
    fechaDesde = "",
    fechaHasta = "",
    ordenarPor = "fecha",
    direccion = "asc",
  } = {}) => {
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
      ordenarPor,
      direccion,
    });

    if (busqueda.trim()) {
      params.append("especialidad", busqueda.trim());
      params.append("practica", busqueda.trim());
      params.append("medico", busqueda.trim());
    }

    if (sede) params.append("sede", sede);

    if (fechaDesde) {
      const desde = new Date(fechaDesde);
      desde.setHours(0, 0, 0, 0);
      params.append("fechaHoraDesde", desde.toISOString());
    } else {
      // Por defecto desde hoy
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

    return {
      turnos: (response.data || []).map(mapearTurnoDisponible),
      paginacion: response.paginacion,
    };
  }, */

  buscar: async ({ busqueda = "", sede = "", numeroPagina = 1, limitePorPagina = 10, ordenarPor = "fecha", direccion = "asc", fechaDesde = "", fechaHasta = "" } = {}) => {
  // MOCK - reemplazar cuando el backend esté disponible
  let resultado = turnosMock;

  if (busqueda.trim()) {
    resultado = resultado.filter(
      (t) =>
        t.medico.toLowerCase().includes(busqueda.toLowerCase()) ||
        t.servicio.toLowerCase().includes(busqueda.toLowerCase()) ||
        t.sede.toLowerCase().includes(busqueda.toLowerCase())
    );
  }
  if (sede) {
    resultado = resultado.filter((t) => t.sede === sede);
  }

  if (fechaDesde) {
  resultado = resultado.filter((t) => {
    const [dia, mes, anio] = t.fechaHoraRaw.split("/").map(Number);
    // fechaHoraRaw tiene formato "DD/MM/YYYY, HH:MM"
    const [fechaParte] = t.fechaHoraRaw.split(",");
    const [d, m, a] = fechaParte.trim().split("/").map(Number);
    const fechaTurno = new Date(a, m - 1, d);
    const desde = new Date(fechaDesde);
    return fechaTurno >= desde;
  });
  }

  if (fechaHasta) {
    resultado = resultado.filter((t) => {
      const [fechaParte] = t.fechaHoraRaw.split(",");
      const [d, m, a] = fechaParte.trim().split("/").map(Number);
      const fechaTurno = new Date(a, m - 1, d);
      const hasta = new Date(fechaHasta);
      return fechaTurno <= hasta;
    });
  }

  // Ordenamiento
  if (ordenarPor === "costo") {
    resultado = [...resultado].sort((a, b) => {
      const ca = a.montoPaciente, cb = b.montoPaciente;
      if (ca === null && cb === null) return 0;
      if (ca === null) return 1;
      if (cb === null) return -1;
      return direccion === "desc" ? cb - ca : ca - cb;
    });
  } else {
    // fecha: los mocks ya están ordenados asc, para desc simplemente invertís
    if (direccion === "desc") resultado = [...resultado].reverse();
  }

  const inicio = (numeroPagina - 1) * limitePorPagina;
  const turnos = resultado.slice(inicio, inicio + limitePorPagina);

  return {
    turnos,
    paginacion: {
      totalTurnos: resultado.length,
      totalPaginas: Math.ceil(resultado.length / limitePorPagina),
      numeroPagina,
      limitePorPagina,
    },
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