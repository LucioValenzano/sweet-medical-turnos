import { apiRequest } from "./api";
import { authService } from "./authService";

function normalizarObraSocial(obra) {
  return {
    id: obra.id ?? obra._id,
    nombre: obra.nombre,
  };
}

function normalizarPlan(plan) {
  return {
    id: plan.id ?? plan._id,
    nombre: plan.nombre,
    obraSocialId: plan.obraSocialId ?? plan.obraSocial?.id ?? plan.obraSocial,
  };
}

export const pacienteService = {
  async obtener() {
    const pacienteId = authService.getPacienteId();
    if (!pacienteId) {
      throw new Error("No hay un perfil de paciente asociado a esta cuenta.");
    }

    const paciente = await apiRequest(`/pacientes/${pacienteId}`);
    authService.guardarContextoPaciente(paciente);
    return paciente;
  },

  obtenerPerfil() {
    return pacienteService.obtener();
  },

  async obtenerCobertura() {
    const [obrasResponse, planesResponse] = await Promise.all([
      apiRequest("/obras-sociales"),
      apiRequest("/planes"),
    ]);

    const obrasRaw = obrasResponse?.data ?? obrasResponse ?? [];
    const planesRaw = planesResponse?.data ?? planesResponse ?? [];

    return {
      obrasSociales: obrasRaw.map(normalizarObraSocial),
      planes: planesRaw.map(normalizarPlan),
    };
  },

  async actualizarPerfil(payload) {
    const pacienteId = authService.getPacienteId();
    if (!pacienteId) {
      throw new Error("No hay un perfil de paciente asociado a esta cuenta.");
    }

    const actualizado = await apiRequest(`/pacientes/${pacienteId}`, {
      method: "PUT",
      body: JSON.stringify({
        nombre: payload.nombre?.trim(),
        dni: payload.dni?.trim(),
        obraSocialId: payload.obraSocialId,
        planId: payload.planId,
      }),
    });

    authService.guardarContextoPaciente(actualizado);
    window.dispatchEvent(new Event("perfil-paciente-actualizado"));
    return actualizado;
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
