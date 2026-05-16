import "dotenv/config";
import { MongoDBClient } from "../config/database.js";
import { ObraSocialModel } from "../models/obraSocial.model.js";
import { PacienteModel } from "../models/paciente.model.js";
import { PlanModel } from "../models/plan.model.js";

const demoObrasSociales = [
  { nombre: "OSDE DEMO" },
  { nombre: "Swiss Medical DEMO" },
];

const demoPlanes = [
  { nombre: "210 DEMO", obraSocialNombre: "OSDE DEMO" },
  { nombre: "310 DEMO", obraSocialNombre: "OSDE DEMO" },
  { nombre: "SMG20 DEMO", obraSocialNombre: "Swiss Medical DEMO" },
];

const demoPacientes = [
  {
    usuario: "paciente.demo.1",
    dni: "DEMO-DNI-0001",
    nombre: "Paciente Demo Uno",
    obraSocialNombre: "OSDE DEMO",
    planNombre: "210 DEMO",
  },
  {
    usuario: "paciente.demo.2",
    dni: "DEMO-DNI-0002",
    nombre: "Paciente Demo Dos",
    obraSocialNombre: "OSDE DEMO",
    planNombre: "310 DEMO",
  },
  {
    usuario: "paciente.demo.3",
    dni: "DEMO-DNI-0003",
    nombre: "Paciente Demo Tres",
    obraSocialNombre: "Swiss Medical DEMO",
    planNombre: "SMG20 DEMO",
  },
];

async function seedHealthData() {
  await MongoDBClient.connect();

  const obraSocialNames = demoObrasSociales.map((obraSocial) => obraSocial.nombre);
  const planNames = demoPlanes.map((plan) => plan.nombre);
  const pacienteDnis = demoPacientes.map((paciente) => paciente.dni);

  await PacienteModel.deleteMany({ dni: { $in: pacienteDnis } });
  await PlanModel.deleteMany({ nombre: { $in: planNames } });
  await ObraSocialModel.deleteMany({ nombre: { $in: obraSocialNames } });

  const obrasSocialesCreadas = await ObraSocialModel.insertMany(
    demoObrasSociales.map((obraSocial) => ({
      ...obraSocial,
      planes: [],
    })),
  );

  const obrasPorNombre = new Map(
    obrasSocialesCreadas.map((obraSocial) => [obraSocial.nombre, obraSocial]),
  );

  const planesCreados = [];

  for (const plan of demoPlanes) {
    const obraSocial = obrasPorNombre.get(plan.obraSocialNombre);

    if (!obraSocial) {
      throw new Error(`No se encontro la obra social demo ${plan.obraSocialNombre}`);
    }

    const planCreado = await PlanModel.create({
      nombre: plan.nombre,
      obraSocial: obraSocial._id,
    });

    planesCreados.push(planCreado);

    await ObraSocialModel.findByIdAndUpdate(obraSocial._id, {
      $addToSet: { planes: planCreado._id },
    });
  }

  const planesPorNombre = new Map(
    planesCreados.map((plan) => [plan.nombre, plan]),
  );

  for (const paciente of demoPacientes) {
    const obraSocial = obrasPorNombre.get(paciente.obraSocialNombre);
    const plan = planesPorNombre.get(paciente.planNombre);

    if (!obraSocial || !plan) {
      throw new Error(`No se pudo resolver la relacion demo para ${paciente.dni}`);
    }

    await PacienteModel.create({
      usuario: paciente.usuario,
      dni: paciente.dni,
      nombre: paciente.nombre,
      obraSocial: obraSocial._id,
      plan: plan._id,
    });
  }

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
