export const MOCK_PACIENTES = [
  {
    id: "pac-1",
    nombre: "María",
    apellido: "González",
    usuario: "mgonzalez",
    dni: "30111222",
    email: "maria.gonzalez@mail.com",
    obraSocial: "OSDE 210",
  },
  {
    id: "pac-2",
    nombre: "Lucas",
    apellido: "Fernández",
    usuario: "lfernandez",
    dni: "32444555",
    email: "lucas.fernandez@mail.com",
    obraSocial: "Swiss Medical SMG20",
  },
  {
    id: "pac-3",
    nombre: "Valentina",
    apellido: "Ruiz",
    usuario: "vruiz",
    dni: "35666777",
    email: "valentina.ruiz@mail.com",
    obraSocial: "Galeno Oro",
  },
];

export const MOCK_MEDICOS = [
  {
    id: "med-1",
    nombre: "Carlos",
    apellido: "Martínez",
    usuario: "cmartinez",
    matricula: "MN 45821",
    especialidad: "Cardiología",
  },
  {
    id: "med-2",
    nombre: "Laura",
    apellido: "Benítez",
    usuario: "lbenitez",
    matricula: "MN 39204",
    especialidad: "Dermatología",
  },
  {
    id: "med-3",
    nombre: "Diego",
    apellido: "Acosta",
    usuario: "dacosta",
    matricula: "MN 51003",
    especialidad: "Traumatología",
  },
];

export const MOCK_OBRAS_SOCIALES = [
  { id: "os-1", nombre: "OSDE" },
  { id: "os-2", nombre: "Swiss Medical" },
  { id: "os-3", nombre: "Galeno" },
];

export const MOCK_PLANES = [
  { id: "plan-1", nombre: "210", obraSocialId: "os-1", obraSocial: "OSDE" },
  { id: "plan-2", nombre: "310", obraSocialId: "os-1", obraSocial: "OSDE" },
  { id: "plan-3", nombre: "SMG20", obraSocialId: "os-2", obraSocial: "Swiss Medical" },
  { id: "plan-4", nombre: "SMG30", obraSocialId: "os-2", obraSocial: "Swiss Medical" },
  { id: "plan-5", nombre: "Oro", obraSocialId: "os-3", obraSocial: "Galeno" },
  { id: "plan-6", nombre: "Plata", obraSocialId: "os-3", obraSocial: "Galeno" },
];

export const MOCK_TURNOS_RESERVADOS = [
  {
    id: "turno-1",
    paciente: "María González",
    medico: "Dr. Carlos Martínez",
    especialidad: "Cardiología",
    practica: "Consulta cardiológica",
    fechaHora: "2026-05-22T09:30:00",
    sede: "Belgrano",
    estado: "RESERVADO",
    costoPaciente: 8500,
  },
  {
    id: "turno-2",
    paciente: "Lucas Fernández",
    medico: "Dra. Laura Benítez",
    especialidad: "Dermatología",
    practica: "Control de lunares",
    fechaHora: "2026-05-23T11:00:00",
    sede: "Palermo",
    estado: "RESERVADO",
    costoPaciente: 6200,
  },
  {
    id: "turno-3",
    paciente: "Valentina Ruiz",
    medico: "Dr. Diego Acosta",
    especialidad: "Traumatología",
    practica: "Consulta por esguince",
    fechaHora: "2026-05-24T16:15:00",
    sede: "Microcentro",
    estado: "RESERVADO",
    costoPaciente: 7800,
  },
  {
    id: "turno-4",
    paciente: "María González",
    medico: "Dra. Laura Benítez",
    especialidad: "Dermatología",
    practica: "Consulta dermatológica",
    fechaHora: "2026-05-26T08:45:00",
    sede: "Belgrano",
    estado: "RESERVADO",
    costoPaciente: 5900,
  },
];
