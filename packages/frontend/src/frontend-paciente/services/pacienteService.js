import { apiRequest } from "./api";
import { authService } from "./authService";
import {
  obrasSocialesPacienteMock,
  pacienteMock,
  planesPacienteMock,
  turnosDisponiblesPacienteMock,
} from "../mocks/pacienteMock";

const MOCK_DELAY_MS = 350;

function responderMock(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), MOCK_DELAY_MS);
  });
}

export const pacienteService = {
    obtener: async () => {
    const pacienteId = authService.getPacienteId();
    const paciente = await apiRequest(`/pacientes/${pacienteId}`);
    authService.guardarContextoPaciente(paciente);
    return paciente;
  },

  obtenerPerfil() {
    return responderMock({ ...pacienteMock });
  },

  actualizarPerfil(payload) {
    return responderMock({ ...payload });
  },

  obtenerCobertura() {
    return responderMock({
      obrasSociales: obrasSocialesPacienteMock,
      planes: planesPacienteMock,
    });
  },

  registrarManual(payload) {
    return responderMock({
      id: `paciente-${Date.now()}`,
      ...payload,
    });
  },

  buscarTurnosDisponibles(filtros = {}) {
    const normalizar = (valor) => String(valor || "").toLowerCase();

    const resultados = turnosDisponiblesPacienteMock.filter((turno) => {
      const profesional = normalizar(turno.profesional);
      const especialidad = normalizar(turno.especialidad);
      const sede = normalizar(turno.sede);

      return (
        profesional.includes(normalizar(filtros.profesional)) &&
        especialidad.includes(normalizar(filtros.especialidad)) &&
        sede.includes(normalizar(filtros.sede))
      );
    });

    return responderMock(resultados.map((turno) => ({ ...turno })));
  },

  
};

export const sedesService = {
  obtener: async () => {
    const medicos = await apiRequest("/medicos");
    const lista = Array.isArray(medicos) ? medicos : [];
    const sedes = new Map();

    for (const medico of lista) {
      for (const sede of medico.sedes ?? []) {
        if (sede?.nombre) {
          sedes.set(sede.nombre, { id: sede.id ?? sede.nombre, nombre: sede.nombre });
        }
      }
    }

    return Array.from(sedes.values());
  },
};