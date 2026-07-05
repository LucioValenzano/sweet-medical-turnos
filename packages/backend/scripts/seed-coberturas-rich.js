import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { ObraSocialModel } from "../models/obraSocial.model.js";
import { PlanModel } from "../models/plan.model.js";
import { MedicoModel } from "../models/medico.model.js";

const ids = {
  obraSocialOsde: new mongoose.Types.ObjectId("6817a0010000000000000001"),
  obraSocialSwiss: new mongoose.Types.ObjectId("6817a0010000000000000002"),
  planOsde210: new mongoose.Types.ObjectId("6817a0010000000000000011"),
  planOsde310: new mongoose.Types.ObjectId("6817a0010000000000000012"),
  planSwiss20: new mongoose.Types.ObjectId("6817a0010000000000000013"),
};

function coberturaEspecialidad(especialidad, nivel) {
  return {
    especialidad: {
      id: String(especialidad._id),
      nombre: especialidad.nombre,
    },
    nivel,
  };
}

function coberturaPractica(practica, nivel) {
  return {
    practica: {
      id: String(practica._id),
      codigo: practica.codigo,
      nombre: practica.nombre,
    },
    nivel,
  };
}

async function seedCoberturasRich() {
  await MongoDBClient.connect();

  const medicos = await MedicoModel.find({}).lean();

  if (medicos.length < 3) {
    throw new Error("Faltan médicos. Corré primero node scripts/seed-medicos-turnos-rich.js");
  }

  const ana = medicos.find((m) => m.nombre === "Dra. Ana Torres");
  const maria = medicos.find((m) => m.nombre === "Dra. Maria Lopez");
  const carlos = medicos.find((m) => m.nombre === "Dr. Carlos Ruiz");

  if (!ana || !maria || !carlos) {
    throw new Error("No se encontraron todos los médicos esperados para armar coberturas");
  }

  const [cardiologia, clinicaMedica] = ana.especialidades;
  const [electrocardiograma, holter] = ana.practicas;
  const [dermatologia, pediatria] = maria.especialidades;
  const [biopsiaPiel, crioterapia] = maria.practicas;
  const [traumatologia, neurologia] = carlos.especialidades;
  const [infiltracion, electromiografia] = carlos.practicas;

  await ObraSocialModel.findByIdAndUpdate(
    ids.obraSocialOsde,
    {
      nombre: "OSDE DEMO",
      planes: [ids.planOsde210, ids.planOsde310],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await ObraSocialModel.findByIdAndUpdate(
    ids.obraSocialSwiss,
    {
      nombre: "Swiss Medical DEMO",
      planes: [ids.planSwiss20],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await PlanModel.findByIdAndUpdate(
    ids.planOsde210,
    {
      nombre: "210 DEMO",
      obraSocial: ids.obraSocialOsde,
      coberturasEspecialidad: [
        coberturaEspecialidad(cardiologia, "TOTAL"),
        coberturaEspecialidad(dermatologia, "PARCIAL"),
        coberturaEspecialidad(traumatologia, "PARCIAL"),
      ],
      coberturasPractica: [
        coberturaPractica(electrocardiograma, "TOTAL"),
        coberturaPractica(crioterapia, "PARCIAL"),
        coberturaPractica(infiltracion, "PARCIAL"),
      ],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await PlanModel.findByIdAndUpdate(
    ids.planOsde310,
    {
      nombre: "310 DEMO",
      obraSocial: ids.obraSocialOsde,
      coberturasEspecialidad: [
        coberturaEspecialidad(cardiologia, "TOTAL"),
        coberturaEspecialidad(clinicaMedica, "TOTAL"),
        coberturaEspecialidad(dermatologia, "TOTAL"),
        coberturaEspecialidad(pediatria, "PARCIAL"),
        coberturaEspecialidad(traumatologia, "TOTAL"),
      ],
      coberturasPractica: [
        coberturaPractica(electrocardiograma, "TOTAL"),
        coberturaPractica(holter, "PARCIAL"),
        coberturaPractica(biopsiaPiel, "TOTAL"),
        coberturaPractica(crioterapia, "PARCIAL"),
        coberturaPractica(electromiografia, "PARCIAL"),
      ],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  await PlanModel.findByIdAndUpdate(
    ids.planSwiss20,
    {
      nombre: "SMG20 DEMO",
      obraSocial: ids.obraSocialSwiss,
      coberturasEspecialidad: [
        coberturaEspecialidad(neurologia, "TOTAL"),
        coberturaEspecialidad(pediatria, "TOTAL"),
      ],
      coberturasPractica: [
        coberturaPractica(electromiografia, "TOTAL"),
        coberturaPractica(holter, "TOTAL"),
      ],
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  console.log("Seed de obras sociales y planes completada");
  console.log(`Obra social: OSDE DEMO (${ids.obraSocialOsde})`);
  console.log(`Plan: 210 DEMO (${ids.planOsde210})`);
  console.log(`Plan: 310 DEMO (${ids.planOsde310})`);
  console.log(`Obra social: Swiss Medical DEMO (${ids.obraSocialSwiss})`);
  console.log(`Plan: SMG20 DEMO (${ids.planSwiss20})`);
}

seedCoberturasRich()
  .catch((error) => {
    console.error("Error al seedear coberturas:", error);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
