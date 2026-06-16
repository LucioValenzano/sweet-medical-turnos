import { apiRequest } from "../../services/api";

export const adminService = {
  listarPacientes: () => apiRequest("/pacientes"),

  actualizarPaciente: (id, payload) =>
    apiRequest(`/pacientes/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  eliminarPaciente: (id) =>
    apiRequest(`/pacientes/${id}`, {
      method: "DELETE",
    }),

  listarMedicos: () => apiRequest("/medicos"),

  obtenerMedico: (id) => apiRequest(`/medicos/${id}`),

  actualizarMedico: (id, payload) =>
    apiRequest(`/medicos/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  eliminarMedico: (id) =>
    apiRequest(`/medicos/${id}`, {
      method: "DELETE",
    }),

  crearMedico: (payload) =>
    apiRequest("/auth/medico", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  reiniciarPassword: (payload) =>
    apiRequest("/auth/reiniciar-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listarTurnosReservados: () =>
    apiRequest("/turnos?estado=RESERVADO&limitePorPagina=50&numeroPagina=1"),

  generarTurnosDisponibles: (payload) =>
    apiRequest("/turnos/generar-disponibles", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listarObrasSociales: async () => {
    const response = await apiRequest("/obras-sociales");
    return response.data ?? [];
  },

  actualizarObraSocial: async (id, payload) => {
    const response = await apiRequest(`/obras-sociales/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return response.data;
  },

  eliminarObraSocial: (id) =>
    apiRequest(`/obras-sociales/${id}`, {
      method: "DELETE",
    }),

  listarPlanes: async () => {
    const response = await apiRequest("/planes");
    return response.data ?? [];
  },

  actualizarPlan: async (id, payload) => {
    const response = await apiRequest(`/planes/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return response.data;
  },

  eliminarPlan: (id) =>
    apiRequest(`/planes/${id}`, {
      method: "DELETE",
    }),
};
