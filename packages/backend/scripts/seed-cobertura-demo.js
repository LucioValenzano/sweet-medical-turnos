import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { ObraSocialModel } from "../models/obraSocial.model.js";
import { PlanModel } from "../models/plan.model.js";
import { TurnoModel } from "../models/turno.model.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";

const ids = {
  obraSocial: new mongoose.Types.ObjectId("6817a0010000000000001001"),
  planMixto: new mongoose.Types.ObjectId("6817a0010000000000001011"),
  planTotal: new mongoose.Types.ObjectId("6817a0010000000000001012"),
  turnoCardio: new mongoose.Types.ObjectId("6817a0010000000000001101"),
  turnoDoppler: new mongoose.Types.ObjectId("6817a0010000000000001102"),
  turnoCardioExtra: new mongoose.Types.ObjectId("6817a0010000000000001103"),
};

const medicoCardio = {
  id: "medico-cobertura-demo-1",
  nombre: "Dra. Cobertura Total",
  matricula: "MN90001",
};

const medicoDoppler = {
  id: "medico-cobertura-demo-2",
  nombre: "Dr. Cobertura Parcial",
  matricula: "MN90002",
};

const sedeCentro = {
  id: "sede-cobertura-demo-centro",
  nombre: "Centro Demo Coberturas",
  direccion: "Av. Demo 123",
};

const especialidadCardio = {
  id: "esp-demo-cardio-total",
  nombre: "Cardiologia",
  duracionTurnoEnMins: 30,
  costoConsulta: 18000,
};

const practicaDoppler = {
  id: "prac-demo-doppler-parcial",
  codigo: "DOP-001",
  nombre: "Ecografia Doppler",
  duracionTurnoEnMins: 45,
  costo: 26000,
};

const coberturasEspecialidadMixtas = [
  {
    especialidad: {
      id: especialidadCardio.id,
      nombre: especialidadCardio.nombre,
    },
    nivel: "TOTAL",
  },
  {
    especialidad: {
      id: "esp-demo-cardio",
      nombre: "Cardiologia",
    },
    nivel: "TOTAL",
  },
];

const coberturasPracticaMixtas = [
  {
    practica: {
      id: practicaDoppler.id,
      codigo: practicaDoppler.codigo,
      nombre: practicaDoppler.nombre,
    },
    nivel: "PARCIAL",
  },
  {
    practica: {
      id: "prac-demo-eco",
      codigo: "ECO-DOP",
      nombre: "Ecografia Doppler",
    },
    nivel: "PARCIAL",
  },
];

function crearFechaRelativa(diasDesdeHoy, hora, minutos = 0) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + diasDesdeHoy);
  fecha.setHours(hora, minutos, 0, 0);
  return fecha;
}

async function seedCoberturaDemo() {
  await MongoDBClient.connect();

  await ObraSocialModel.findByIdAndUpdate(
    ids.obraSocial,
    {
      nombre: "Cobertura Demo Codex",
      planes: [ids.planMixto, ids.planTotal],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await PlanModel.findByIdAndUpdate(
    ids.planMixto,
    {
      nombre: "Plan Mixto DEMO",
      obraSocial: ids.obraSocial,
      coberturasEspecialidad: coberturasEspecialidadMixtas,
      coberturasPractica: coberturasPracticaMixtas,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await PlanModel.findByIdAndUpdate(
    ids.planTotal,
    {
      nombre: "Plan Total DEMO",
      obraSocial: ids.obraSocial,
      coberturasEspecialidad: coberturasEspecialidadMixtas,
      coberturasPractica: coberturasPracticaMixtas.map((cobertura) => ({
        ...cobertura,
        nivel: "TOTAL",
      })),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const turnos = [
    {
      _id: ids.turnoCardio,
      medico: medicoCardio,
      paciente: null,
      fechaHora: crearFechaRelativa(1, 9, 0),
      sede: sedeCentro,
      especialidad: especialidadCardio,
      practica: null,
      estado: EstadoTurno.DISPONIBLE,
      historialEstados: [],
      costo: especialidadCardio.costoConsulta,
    },
    {
      _id: ids.turnoDoppler,
      medico: medicoDoppler,
      paciente: null,
      fechaHora: crearFechaRelativa(1, 10, 0),
      sede: sedeCentro,
      especialidad: null,
      practica: practicaDoppler,
      estado: EstadoTurno.DISPONIBLE,
      historialEstados: [],
      costo: practicaDoppler.costo,
    },
    {
      _id: ids.turnoCardioExtra,
      medico: medicoCardio,
      paciente: null,
      fechaHora: crearFechaRelativa(2, 11, 30),
      sede: sedeCentro,
      especialidad: especialidadCardio,
      practica: null,
      estado: EstadoTurno.DISPONIBLE,
      historialEstados: [],
      costo: especialidadCardio.costoConsulta,
    },
  ];

  await TurnoModel.deleteMany({
    _id: { $in: [ids.turnoCardio, ids.turnoDoppler, ids.turnoCardioExtra] },
  });

  await TurnoModel.insertMany(turnos);

  console.log("Carga demo de coberturas completada");
  console.log(`Obra social: Cobertura Demo Codex (${ids.obraSocial})`);
  console.log(`Plan mixto: Plan Mixto DEMO (${ids.planMixto})`);
  console.log(`Plan total: Plan Total DEMO (${ids.planTotal})`);
  console.log(`Turnos disponibles creados: ${turnos.length}`);
}

seedCoberturaDemo()
  .catch((error) => {
    console.error("Error al cargar demo de coberturas:", error);
    process.exit(1);
  })
  .finally(async () => {
    await TurnoModel.db.close();
  });
