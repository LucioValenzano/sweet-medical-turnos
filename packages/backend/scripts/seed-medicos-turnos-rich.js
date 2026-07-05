import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { MedicoModel } from "../models/medico.model.js";
import { TurnoModel } from "../models/turno.model.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";

const medicosSeed = [
  {
    usuario: "ana.cardiologia",
    matricula: "MN20001",
    nombre: "Dra. Ana Torres",
    especialidades: [
      { nombre: "Cardiologia", duracionTurnoEnMins: 30, costoConsulta: 18000 },
      { nombre: "Clinica Medica", duracionTurnoEnMins: 20, costoConsulta: 12000 },
    ],
    practicas: [
      { codigo: "ECG-001", nombre: "Electrocardiograma", duracionTurnoEnMins: 20, costo: 9000 },
      { codigo: "HOL-001", nombre: "Holter", duracionTurnoEnMins: 30, costo: 14000 },
    ],
    sedes: [
      { nombre: "Centro Medico Centro", direccion: "Av. Corrientes 1234" },
      { nombre: "Centro Medico Norte", direccion: "Av. Cabildo 2450" },
    ],
    disponibilidades: [
      { diaSemana: 1, horaDesde: "08:00", horaHasta: "12:00", sede: "Centro Medico Centro" },
      { diaSemana: 3, horaDesde: "14:00", horaHasta: "18:00", sede: "Centro Medico Norte" },
    ],
  },
  {
    usuario: "maria.derma",
    matricula: "MN20002",
    nombre: "Dra. Maria Lopez",
    especialidades: [
      { nombre: "Dermatologia", duracionTurnoEnMins: 20, costoConsulta: 13000 },
      { nombre: "Pediatria", duracionTurnoEnMins: 25, costoConsulta: 12500 },
    ],
    practicas: [
      { codigo: "BIO-001", nombre: "Biopsia de Piel", duracionTurnoEnMins: 40, costo: 22000 },
      { codigo: "CRT-001", nombre: "Crioterapia", duracionTurnoEnMins: 30, costo: 17500 },
    ],
    sedes: [
      { nombre: "Clinica Sur", direccion: "Av. Belgrano 845" },
      { nombre: "Clinica Oeste", direccion: "Av. Rivadavia 5600" },
    ],
    disponibilidades: [
      { diaSemana: 2, horaDesde: "09:00", horaHasta: "13:00", sede: "Clinica Sur" },
      { diaSemana: 4, horaDesde: "15:00", horaHasta: "19:00", sede: "Clinica Oeste" },
    ],
  },
  {
    usuario: "carlos.trauma",
    matricula: "MN20003",
    nombre: "Dr. Carlos Ruiz",
    especialidades: [
      { nombre: "Traumatologia", duracionTurnoEnMins: 25, costoConsulta: 16000 },
      { nombre: "Neurologia", duracionTurnoEnMins: 30, costoConsulta: 19000 },
    ],
    practicas: [
      { codigo: "INF-001", nombre: "Infiltracion", duracionTurnoEnMins: 35, costo: 21000 },
      { codigo: "EMG-001", nombre: "Electromiografia", duracionTurnoEnMins: 45, costo: 28000 },
    ],
    sedes: [
      { nombre: "Instituto del Deporte", direccion: "Av. Libertador 7000" },
      { nombre: "Centro Neurologico", direccion: "Av. Santa Fe 3200" },
    ],
    disponibilidades: [
      { diaSemana: 1, horaDesde: "10:00", horaHasta: "14:00", sede: "Instituto del Deporte" },
      { diaSemana: 5, horaDesde: "08:00", horaHasta: "12:00", sede: "Centro Neurologico" },
    ],
  },
];

function crearFechaRelativa(diasDesdeHoy, hora, minutos = 0) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + diasDesdeHoy);
  fecha.setHours(hora, minutos, 0, 0);
  return fecha;
}

function crearTurnoDisponible({ medico, sede, fechaHora, especialidad = null, practica = null, costo = null }) {
  return {
    medico: {
      id: String(medico._id),
      usuario: medico.usuario,
      nombre: medico.nombre,
      matricula: medico.matricula,
    },
    paciente: null,
    fechaHora,
    sede: {
      id: String(sede._id),
      nombre: sede.nombre,
      direccion: sede.direccion,
    },
    practica,
    especialidad,
    estado: EstadoTurno.DISPONIBLE,
    historialEstados: [],
    costo,
  };
}

function mapearEspecialidad(especialidad) {
  return {
    id: String(especialidad._id),
    nombre: especialidad.nombre,
    duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
    costoConsulta: especialidad.costoConsulta,
  };
}

function mapearPractica(practica) {
  return {
    id: String(practica._id),
    codigo: practica.codigo,
    nombre: practica.nombre,
    duracionTurnoEnMins: practica.duracionTurnoEnMins,
    costo: practica.costo,
  };
}

function generarTurnosParaMedico(medico, indiceMedico) {
  const turnos = [];
  const sedePrincipal = medico.sedes[0];
  const sedeSecundaria = medico.sedes[1] ?? medico.sedes[0];

  medico.especialidades.forEach((especialidad, indiceEspecialidad) => {
    turnos.push(
      crearTurnoDisponible({
        medico,
        sede: indiceEspecialidad % 2 === 0 ? sedePrincipal : sedeSecundaria,
        fechaHora: crearFechaRelativa(1 + indiceMedico + indiceEspecialidad, 9 + indiceEspecialidad, 0),
        especialidad: mapearEspecialidad(especialidad),
        costo: especialidad.costoConsulta,
      }),
      crearTurnoDisponible({
        medico,
        sede: indiceEspecialidad % 2 === 0 ? sedePrincipal : sedeSecundaria,
        fechaHora: crearFechaRelativa(4 + indiceMedico + indiceEspecialidad, 11 + indiceEspecialidad, 30),
        especialidad: mapearEspecialidad(especialidad),
        costo: especialidad.costoConsulta,
      }),
    );
  });

  medico.practicas.forEach((practica, indicePractica) => {
    turnos.push(
      crearTurnoDisponible({
        medico,
        sede: indicePractica % 2 === 0 ? sedePrincipal : sedeSecundaria,
        fechaHora: crearFechaRelativa(2 + indiceMedico + indicePractica, 15 + indicePractica, 0),
        practica: mapearPractica(practica),
        costo: practica.costo,
      }),
      crearTurnoDisponible({
        medico,
        sede: indicePractica % 2 === 0 ? sedePrincipal : sedeSecundaria,
        fechaHora: crearFechaRelativa(5 + indiceMedico + indicePractica, 17 + indicePractica, 30),
        practica: mapearPractica(practica),
        costo: practica.costo,
      }),
    );
  });

  return turnos;
}

async function seedMedicosYTurnos() {
  await MongoDBClient.connect();

  const turnosEliminados = await TurnoModel.deleteMany({});
  const medicosEliminados = await MedicoModel.deleteMany({});

  const medicosInsertados = await MedicoModel.insertMany(medicosSeed);
  const turnos = medicosInsertados.flatMap((medico, indice) => generarTurnosParaMedico(medico, indice));
  const turnosInsertados = await TurnoModel.insertMany(turnos);

  console.log("Seed completada");
  console.log(`Turnos eliminados: ${turnosEliminados.deletedCount}`);
  console.log(`Medicos eliminados: ${medicosEliminados.deletedCount}`);
  console.log(`Medicos insertados: ${medicosInsertados.length}`);
  console.log(`Turnos insertados: ${turnosInsertados.length}`);
  console.log("Especialidades cargadas: Cardiologia, Clinica Medica, Dermatologia, Pediatria, Traumatologia, Neurologia");
  console.log("Practicas cargadas: Electrocardiograma, Holter, Biopsia de Piel, Crioterapia, Infiltracion, Electromiografia");
}

seedMedicosYTurnos()
  .catch((error) => {
    console.error("Error al seedear medicos y turnos:", error);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
