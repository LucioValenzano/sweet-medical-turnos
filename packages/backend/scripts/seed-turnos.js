import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";
import "../models/obraSocial.model.js";
import { PacienteModel } from "../models/paciente.model.js";
import "../models/plan.model.js";
import { TurnoModel } from "../models/turno.model.js";

const turnoIds = {
  disponibleCardiologia: new mongoose.Types.ObjectId("6817a0010000000000000101"),
  reservadoCardiologia: new mongoose.Types.ObjectId("6817a0010000000000000102"),
  disponiblePractica: new mongoose.Types.ObjectId("6817a0010000000000000103"),
  canceladoPractica: new mongoose.Types.ObjectId("6817a0010000000000000104"),
};

const demoMedicos = [
  {
    id: "medico-demo-1",
    nombre: "Dra. Ana Lopez",
    matricula: "MN12345",
    sede: {
      id: "sede-demo-centro",
      nombre: "Clinica Centro",
      direccion: "Av. Siempre Viva 123",
    },
    especialidad: {
      id: "esp-demo-cardio",
      nombre: "Cardiologia",
      duracionTurnoEnMins: 30,
      costoConsulta: 5000,
    },
  },
  {
    id: "medico-demo-2",
    nombre: "Dr. Martin Perez",
    matricula: "MN67890",
    sede: {
      id: "sede-demo-norte",
      nombre: "Centro Medico Norte",
      direccion: "Av. Cabildo 456",
    },
    practica: {
      id: "prac-demo-eco",
      codigo: "ECO-DOP",
      nombre: "Ecografia Doppler",
      duracionTurnoEnMins: 45,
      costo: 8500,
    },
  },
];

function crearFechaRelativa(diasDesdeHoy, hora, minutos = 0) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + diasDesdeHoy);
  fecha.setHours(hora, minutos, 0, 0);
  return fecha;
}

const DEMO_PACIENTE_DNIS = ["30111001", "30111002", "30111003"];

async function obtenerPacientesDemo() {
  const pacientes = await PacienteModel.find({
    dni: { $in: DEMO_PACIENTE_DNIS },
  })
    .populate("obraSocial")
    .populate("plan")
    .lean();

  if (pacientes.length < 3) {
    throw new Error("Faltan pacientes demo. Corre primero npm run seed:health --workspace=backend");
  }

  return new Map(pacientes.map((paciente) => [paciente.dni, paciente]));
}

function mapearPacienteTurno(paciente) {
  return {
    id: String(paciente._id),
    usuario: paciente.usuario,
    nombre: paciente.nombre,
    dni: paciente.dni,
    obraSocial: {
      id: String(paciente.obraSocial?._id ?? paciente.obraSocial),
      nombre: paciente.obraSocial?.nombre,
    },
    plan: {
      id: String(paciente.plan?._id ?? paciente.plan),
      nombre: paciente.plan?.nombre,
    },
  };
}

async function seedTurnos() {
  await MongoDBClient.connect();

  const pacientes = await obtenerPacientesDemo();
  const pacienteUno = mapearPacienteTurno(pacientes.get(DEMO_PACIENTE_DNIS[0]));
  const pacienteDos = mapearPacienteTurno(pacientes.get(DEMO_PACIENTE_DNIS[1]));

  const turnosDemo = [
    {
      _id: turnoIds.disponibleCardiologia,
      medico: {
        id: demoMedicos[0].id,
        nombre: demoMedicos[0].nombre,
        matricula: demoMedicos[0].matricula,
      },
      paciente: null,
      fechaHora: crearFechaRelativa(1, 9, 0),
      sede: demoMedicos[0].sede,
      especialidad: demoMedicos[0].especialidad,
      practica: null,
      estado: EstadoTurno.DISPONIBLE,
      historialEstados: [],
      costo: demoMedicos[0].especialidad.costoConsulta,
    },
    {
      _id: turnoIds.reservadoCardiologia,
      medico: {
        id: demoMedicos[0].id,
        nombre: demoMedicos[0].nombre,
        matricula: demoMedicos[0].matricula,
      },
      paciente: pacienteUno,
      fechaHora: crearFechaRelativa(1, 9, 30),
      sede: demoMedicos[0].sede,
      especialidad: demoMedicos[0].especialidad,
      practica: null,
      estado: EstadoTurno.RESERVADO,
      historialEstados: [
        {
          fechaHoraIngreso: new Date(),
          estado: EstadoTurno.RESERVADO,
          usuario: pacienteUno,
          motivo: "Reserva demo",
        },
      ],
      costo: demoMedicos[0].especialidad.costoConsulta,
    },
    {
      _id: turnoIds.disponiblePractica,
      medico: {
        id: demoMedicos[1].id,
        nombre: demoMedicos[1].nombre,
        matricula: demoMedicos[1].matricula,
      },
      paciente: null,
      fechaHora: crearFechaRelativa(2, 11, 0),
      sede: demoMedicos[1].sede,
      especialidad: null,
      practica: demoMedicos[1].practica,
      estado: EstadoTurno.DISPONIBLE,
      historialEstados: [],
      costo: demoMedicos[1].practica.costo,
    },
    {
      _id: turnoIds.canceladoPractica,
      medico: {
        id: demoMedicos[1].id,
        nombre: demoMedicos[1].nombre,
        matricula: demoMedicos[1].matricula,
      },
      paciente: pacienteDos,
      fechaHora: crearFechaRelativa(3, 15, 0),
      sede: demoMedicos[1].sede,
      especialidad: null,
      practica: demoMedicos[1].practica,
      estado: EstadoTurno.CANCELADO,
      historialEstados: [
        {
          fechaHoraIngreso: new Date(),
          estado: EstadoTurno.RESERVADO,
          usuario: pacienteDos,
          motivo: "Reserva demo",
        },
        {
          fechaHoraIngreso: new Date(),
          estado: EstadoTurno.CANCELADO,
          usuario: pacienteDos,
          motivo: "Cancelacion demo",
        },
      ],
      costo: demoMedicos[1].practica.costo,
    },
  ];

  await TurnoModel.deleteMany({
    $or: [
      { _id: { $in: Object.values(turnoIds) } },
      { "medico.id": { $in: demoMedicos.map((medico) => medico.id) } },
    ],
  });

  await TurnoModel.insertMany(turnosDemo);

  console.log("Turnos demo insertados:");
  console.log("- Disponibles: 2");
  console.log("- Reservados: 1");
  console.log("- Cancelados: 1");
}

seedTurnos()
  .catch((error) => {
    console.error("Error al cargar turnos demo:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await TurnoModel.db.close();
  });
