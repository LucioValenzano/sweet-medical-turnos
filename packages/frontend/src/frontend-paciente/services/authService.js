const PACIENTE_ID_FALLBACK = "6a08f342123d94c0d09eb42f";

export const authService = {
  getToken: () => localStorage.getItem("token"),

  getPacienteId: () => localStorage.getItem("pacienteId") || PACIENTE_ID_FALLBACK,

  getObraSocialId: () => localStorage.getItem("obraSocialId"),

  getPlanId: () => localStorage.getItem("planId"),

  guardarContextoPaciente(paciente) {
    if (!paciente) {
      return;
    }

    if (paciente.id) {
      localStorage.setItem("pacienteId", paciente.id);
    }

    if (paciente.obraSocial?.id) {
      localStorage.setItem("obraSocialId", paciente.obraSocial.id);
    }

    if (paciente.plan?.id) {
      localStorage.setItem("planId", paciente.plan.id);
    }
  },

  isAuthenticated: () => !!localStorage.getItem("token"),
};
