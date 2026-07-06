import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import obraSocialService from "../services/obraSocial.service.js";

async function seedSinCobertura() {
  await MongoDBClient.connect();

  const { obraSocial, plan } = await obraSocialService.obtenerCoberturaSinCobertura();

  console.log("Cobertura default disponible:");
  console.log(`- Obra social: ${obraSocial.nombre} (${obraSocial._id})`);
  console.log(`- Plan: ${plan.nombre} (${plan._id})`);
  console.log("- Beneficios: ninguno. El paciente paga el costo completo.");
}

seedSinCobertura()
  .catch((error) => {
    console.error("Error al cargar SIN COBERTURA:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
