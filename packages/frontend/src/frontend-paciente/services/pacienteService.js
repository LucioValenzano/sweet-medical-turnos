import { apiRequest } from "./api";
import { authService } from "./authService";

export const pacienteService = {
  obtener: async () => {
    const pacienteId = authService.getPacienteId();
    const paciente = await apiRequest(`/pacientes/${pacienteId}`);
    authService.guardarContextoPaciente(paciente);
    return paciente;
  },

  actualizarObraSocial: async ({ obraSocialId, planId }) => {
    const pacienteId = authService.getPacienteId();
    const paciente = await apiRequest(`/pacientes/${pacienteId}`, {
      method: "PUT",
      body: JSON.stringify({ obraSocialId, planId }),
    });
    authService.guardarContextoPaciente(paciente);
    return paciente;
  },
};

export const obraSocialService = {
  obtenerTodas: async () => {
    const response = await apiRequest("/obras-sociales");
    return response.data ?? response ?? [];
  },

  obtenerPlanes: async (obraSocialId) => {
    const response = await apiRequest("/planes");
    const planes = response.data ?? response ?? [];
    return planes.filter((plan) => plan.obraSocialId === obraSocialId);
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
