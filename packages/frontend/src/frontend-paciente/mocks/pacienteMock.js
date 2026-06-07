export const pacienteMock = {
  id: "paciente-demo",
  dni: "40123456",
  nombre: "Maria Gomez",
  email: "maria.gomez@email.com",
  telefono: "11 4321-9876",
  obraSocial: "Medica Plus",
  plan: "Plan 300",
};

export const obrasSocialesPacienteMock = [
  { id: "medica-plus", nombre: "Medica Plus" },
  { id: "salud-total", nombre: "Salud Total" },
  { id: "vida-red", nombre: "Vida Red" },
];

export const planesPacienteMock = [
  { id: "mp-100", nombre: "Plan 100", obraSocialId: "medica-plus" },
  { id: "mp-300", nombre: "Plan 300", obraSocialId: "medica-plus" },
  { id: "st-integral", nombre: "Integral", obraSocialId: "salud-total" },
  { id: "st-familiar", nombre: "Familiar", obraSocialId: "salud-total" },
  { id: "vr-classic", nombre: "Classic", obraSocialId: "vida-red" },
  { id: "vr-premium", nombre: "Premium", obraSocialId: "vida-red" },
];

export const turnosDisponiblesPacienteMock = [
  {
    id: "disp-001",
    profesional: "Dra. Laura Fernandez",
    especialidad: "Clinica medica",
    practica: "Consulta general",
    sede: "Centro Medico Norte",
    fecha: "2026-06-12",
    hora: "09:30",
    cobertura: "Cubierto",
    costo: 0,
  },
  {
    id: "disp-002",
    profesional: "Dr. Martin Silva",
    especialidad: "Cardiologia",
    practica: "Control cardiologico",
    sede: "Sanatorio Central",
    fecha: "2026-06-18",
    hora: "15:00",
    cobertura: "Parcial",
    costo: 8500,
  },
  {
    id: "disp-003",
    profesional: "Dra. Paula Acosta",
    especialidad: "Dermatologia",
    practica: "Consulta dermatologica",
    sede: "Consultorios Palermo",
    fecha: "2026-06-22",
    hora: "11:15",
    cobertura: "No cubierto",
    costo: 18000,
  },
  {
    id: "disp-004",
    profesional: "Dr. Nicolas Duarte",
    especialidad: "Traumatologia",
    practica: "Evaluacion traumatologica",
    sede: "Centro Medico Sur",
    fecha: "2026-06-26",
    hora: "17:45",
    cobertura: "Cubierto",
    costo: 0,
  },
];
