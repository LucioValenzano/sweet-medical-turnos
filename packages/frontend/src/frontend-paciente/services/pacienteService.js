import { apiRequest } from "./api";
import { authService } from "./authService";

export const pacienteService = {
/*   obtener: async () => {
    const pacienteId = authService.getPacienteId();
    const response = await apiRequest(`/pacientes/${pacienteId}`);
    return response.data ?? response;
  }, */

  obtener: async () => {
  // MOCK - reemplazar cuando el backend esté disponible
  return {
    id: "pac-1",
    nombre: "Juan Pérez",
    usuario: "jperez",
    dni: "12345678",
    email: "jperez@mail.com",
    obraSocial: { id: "os-1", nombre: "OSDE" },
    plan: { id: "plan-1", nombre: "210" },
  };
},

  actualizarObraSocial: async ({ obraSocialId, planId }) => {
    const pacienteId = authService.getPacienteId();
    const response = await apiRequest(`/pacientes/${pacienteId}/obra-social`, {
      method: "PATCH",
      body: JSON.stringify({ obraSocialId, planId }),
    });
    return response.data ?? response;
  },
};

export const obraSocialService = {
 /*  obtenerTodas: async () => {
    const response = await apiRequest("/obras-sociales");
    return response.data ?? response ?? [];
  }, */
  obtenerTodas: async () => {
  // MOCK
  return [
    { id: "os-1", nombre: "OSDE" },
    { id: "os-2", nombre: "Swiss Medical" },
    { id: "os-3", nombre: "Galeno" },
  ];
},

  /* obtenerPlanes: async (obraSocialId) => {
    const response = await apiRequest(`/obras-sociales/${obraSocialId}/planes`);
    return response.data ?? response ?? [];
  }, */
  obtenerPlanes: async (obraSocialId) => {
  // MOCK
  const planes = {
    "os-1": [{ id: "plan-1", nombre: "210" }, { id: "plan-2", nombre: "310" }, { id: "plan-3", nombre: "410" }],
    "os-2": [{ id: "plan-4", nombre: "Básico" }, { id: "plan-5", nombre: "Plus" }],
    "os-3": [{ id: "plan-6", nombre: "Bronce" }, { id: "plan-7", nombre: "Plata" }, { id: "plan-8", nombre: "Oro" }],
  };
  return planes[obraSocialId] ?? [];
},
};

export const sedesService = {
 /*  obtener: async () => {
    const response = await apiRequest("/sedes");
    return response.data ?? response ?? [];
  }, */
  obtener: async () => {
  // MOCK
  return [
    { id: "sede-1", nombre: "Clínica Centro" },
    { id: "sede-2", nombre: "Clínica Palermo" },
    { id: "sede-3", nombre: "Clínica Belgrano" },
  ];
},
};