export const authService = {
  getToken: () => localStorage.getItem("token"),

  getPacienteId: () => localStorage.getItem("pacienteId"),

  getObraSocialId: () => localStorage.getItem("obraSocialId"),

  getPlanId: () => localStorage.getItem("planId"),

  isAuthenticated: () => !!localStorage.getItem("token"),
};