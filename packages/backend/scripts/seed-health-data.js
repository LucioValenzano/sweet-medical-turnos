import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { ObraSocialModel } from "../models/obraSocial.model.js";
import { PacienteModel } from "../models/paciente.model.js";
import { PlanModel } from "../models/plan.model.js";

const ids = {
  obraSocialOsde: new mongoose.Types.ObjectId("6817a0010000000000000001"),
  obraSocialSwiss: new mongoose.Types.ObjectId("6817a0010000000000000002"),
  planOsde210: new mongoose.Types.ObjectId("6817a0010000000000000011"),
  planOsde310: new mongoose.Types.ObjectId("6817a0010000000000000012"),
  planSwiss20: new mongoose.Types.ObjectId("6817a0010000000000000013"),
  pacienteUno: new mongoose.Types.ObjectId("6817a0010000000000000021"),
  pacienteDos: new mongoose.Types.ObjectId("6817a0010000000000000022"),
  pacienteTres: new mongoose.Types.ObjectId("6817a0010000000000000023"),
};

const demoObrasSociales = [
  {
    _id: ids.obraSocialOsde,
    nombre: "OSDE DEMO",
    planes: [ids.planOsde210, ids.planOsde310],
  },
  {
    _id: ids.obraSocialSwiss,
    nombre: "Sweet Medical DEMO",
    planes: [ids.planSwiss20],
  },
];

const demoPlanes = [
  { _id: ids.planOsde210, nombre: "210 DEMO", obraSocial: ids.obraSocialOsde },
  { _id: ids.planOsde310, nombre: "310 DEMO", obraSocial: ids.obraSocialOsde },
  { _id: ids.planSwiss20, nombre: "SMG20 DEMO", obraSocial: ids.obraSocialSwiss },
];

const DEMO_PACIENTE_DNIS = ["30111001", "30111002", "30111003"];
const DEMO_PACIENTE_DNIS_LEGACY = ["DEMO-DNI-0001", "DEMO-DNI-0002", "DEMO-DNI-0003"];

const demoPacientes = [
  {
    _id: ids.pacienteUno,
    usuario: "paciente.demo.1",
    dni: DEMO_PACIENTE_DNIS[0],
    nombre: "Paciente Demo Uno",
    obraSocial: ids.obraSocialOsde,
    plan: ids.planOsde210,
  },
  {
    _id: ids.pacienteDos,
    usuario: "paciente.demo.2",
    dni: DEMO_PACIENTE_DNIS[1],
    nombre: "Paciente Demo Dos",
    obraSocial: ids.obraSocialOsde,
    plan: ids.planOsde310,
  },
  {
    _id: ids.pacienteTres,
    usuario: "paciente.demo.3",
    dni: DEMO_PACIENTE_DNIS[2],
    nombre: "Paciente Demo Tres",
    obraSocial: ids.obraSocialSwiss,
    plan: ids.planSwiss20,
  },
];

async function seedHealthData() {
  await MongoDBClient.connect();

  const obraSocialNames = demoObrasSociales.map((obraSocial) => obraSocial.nombre);
  const planNames = demoPlanes.map((plan) => plan.nombre);
  const pacienteDnis = demoPacientes.map((paciente) => paciente.dni);
  const obraSocialIds = demoObrasSociales.map((obraSocial) => obraSocial._id);
  const planIds = demoPlanes.map((plan) => plan._id);
  const pacienteIds = demoPacientes.map((paciente) => paciente._id);

  await PacienteModel.deleteMany({
    $or: [
      { dni: { $in: [...pacienteDnis, ...DEMO_PACIENTE_DNIS_LEGACY] } },
      { _id: { $in: pacienteIds } },
    ],
  });
  await PlanModel.deleteMany({
    $or: [{ nombre: { $in: planNames } }, { _id: { $in: planIds } }],
  });
  await ObraSocialModel.deleteMany({
    $or: [{ nombre: { $in: obraSocialNames } }, { _id: { $in: obraSocialIds } }],
  });

  const obrasSocialesCreadas = await ObraSocialModel.insertMany(demoObrasSociales);
  const planesCreados = await PlanModel.insertMany(demoPlanes);
  await PacienteModel.insertMany(demoPacientes);

  console.log("Datos demo de salud insertados:");
  console.log(`- Obras sociales: ${obrasSocialesCreadas.length}`);
  console.log(`- Planes: ${planesCreados.length}`);
  console.log(`- Pacientes: ${demoPacientes.length}`);
}

seedHealthData()
  .catch((error) => {
    console.error("Error al cargar datos demo de salud:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await ObraSocialModel.db.close();
  });
