import "dotenv/config";
import { MongoDBClient } from "../config/database.js";
import { MedicoModel } from "../models/medico.model.js";

const demoMedicos = [
  {
    usuario: "jperez",
    matricula: "MN12345",
    nombre: "Juan Perez",

    especialidades: [
      {
        nombre: "Cardiologia",
        duracionTurnoEnMins: 30,
        costoConsulta: 15000,
      },
    ],

    practicas: [
      {
        codigo: "ECO001",
        nombre: "Ecografia",
        duracionTurnoEnMins: 45,
        costo: 22000,
      },
    ],

    sedes: [
      {
        nombre: "Sede Centro",
        direccion: "Av. Siempre Viva 123",
      },
    ],

    disponibilidades: [
      {
        diaSemana: 1,
        horaDesde: "08:00",
        horaHasta: "12:00",
      },
      {
        diaSemana: 3,
        horaDesde: "14:00",
        horaHasta: "18:00",
      },
    ],
  },

  {
    usuario: "mlopez",
    matricula: "MN67890",
    nombre: "Maria Lopez",

    especialidades: [
      {
        nombre: "Dermatologia",
        duracionTurnoEnMins: 20,
        costoConsulta: 12000,
      },
    ],

    practicas: [],

    sedes: [
      {
        nombre: "Sede Norte",
        direccion: "Calle Falsa 456",
      },
    ],

    disponibilidades: [
      {
        diaSemana: 2,
        horaDesde: "09:00",
        horaHasta: "13:00",
      },
    ],
  },
];

async function seedMedicos() {
  await MongoDBClient.connect();

  await MedicoModel.deleteMany({
    usuario: { $in: ["jperez", "mlopez"] },
  });

  await MedicoModel.insertMany(demoMedicos);

  console.log("Medicos demo insertados:");
  console.log("- Juan Perez");
  console.log("- Maria Lopez");
}

seedMedicos()
  .catch((error) => {
    console.error("Error al cargar medicos demo:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await MedicoModel.db.close();
  });