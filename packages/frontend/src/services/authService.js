const STORAGE_KEYS = {
  token: "token",
  usuario: "usuario",
  activeRole: "activeRole",
};

const ROLE_ROUTES = {
  superadmin: "/admin/pacientes",
  medico: "/perfil",
  paciente: "/paciente/perfil",
};

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/v1";

function readUsuario() {
  const raw = localStorage.getItem(STORAGE_KEYS.usuario);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function persistSession({ token, usuario }) {
  localStorage.setItem(STORAGE_KEYS.token, token);
  localStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(usuario));

  const storedRole = localStorage.getItem(STORAGE_KEYS.activeRole);
  if (!storedRole || !usuario.roles.includes(storedRole)) {
    localStorage.setItem(STORAGE_KEYS.activeRole, usuario.roles[0]);
  }
}

async function cargarContextoPacienteSiCorresponde() {
  if (!authService.getRoles().includes("paciente")) {
    return;
  }

  const pacienteId = authService.getPacienteId();
  if (!pacienteId) {
    return;
  }

  try {
    const { pacienteService } = await import("../frontend-paciente/services/pacienteService.js");
    await pacienteService.obtener();
  } catch {
    // El contexto se completará al entrar al portal paciente.
  }
}

export const authService = {
  async login(nombreUsuario, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombreUsuario, password }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "No se pudo iniciar sesión");
    }

    persistSession(data);
    await cargarContextoPacienteSiCorresponde();
    return data;
  },

  async register(payload) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "No se pudo completar el registro");
    }

    persistSession(data);
    await cargarContextoPacienteSiCorresponde();
    return data;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.usuario);
    localStorage.removeItem(STORAGE_KEYS.activeRole);
    localStorage.removeItem("pacienteId");
    localStorage.removeItem("obraSocialId");
    localStorage.removeItem("planId");
    sessionStorage.removeItem("adminSession");
  },

  getToken: () => localStorage.getItem(STORAGE_KEYS.token),

  getUsuario: readUsuario,

  getRoles: () => readUsuario()?.roles ?? [],

  hasRole: (role) => authService.getRoles().includes(role),

  getActiveRole: () =>
    localStorage.getItem(STORAGE_KEYS.activeRole) || authService.getRoles()[0] || null,

  setActiveRole(role) {
    if (!authService.hasRole(role)) {
      return;
    }

    localStorage.setItem(STORAGE_KEYS.activeRole, role);
  },

  getPacienteId: () => readUsuario()?.pacienteId || localStorage.getItem("pacienteId"),

  getMedicoId: () => {
    const medicoId = readUsuario()?.medicoId;
    if (!medicoId || medicoId === "null") {
      return null;
    }
    return medicoId;
  },

  requireMedicoId() {
    const medicoId = authService.getMedicoId();
    if (!medicoId) {
      throw new Error("No hay un perfil de médico asociado a esta cuenta.");
    }
    return medicoId;
  },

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
    } else {
      localStorage.removeItem("obraSocialId");
    }

    if (paciente.plan?.id) {
      localStorage.setItem("planId", paciente.plan.id);
    } else {
      localStorage.removeItem("planId");
    }
  },

  isAuthenticated: () => Boolean(localStorage.getItem(STORAGE_KEYS.token)),

  getRouteForRole(role) {
    return ROLE_ROUTES[role] ?? "/login";
  },

  getDefaultRoute() {
    const activeRole = authService.getActiveRole();
    if (activeRole) {
      return authService.getRouteForRole(activeRole);
    }

    const [firstRole] = authService.getRoles();
    return firstRole ? authService.getRouteForRole(firstRole) : "/login";
  },
};

export default authService;
