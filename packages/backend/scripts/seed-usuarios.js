import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";
import { UsuarioModel } from "../models/usuario.model.js";
import { PacienteModel } from "../models/paciente.model.js";
import { MedicoModel } from "../models/medico.model.js";
import { RolUsuario } from "../domain/enums/RolUsuario.js";

const SUPERADMIN_USUARIO = "admin";
const SUPERADMIN_PASSWORD = "admin123";

const ids = {
  pacienteDos: new mongoose.Types.ObjectId("6817a0010000000000000022"),
};

async function seedUsuarios() {
  await MongoDBClient.connect();

  const passwordHash = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);

  await UsuarioModel.deleteMany({
    nombreUsuario: {
      $in: [SUPERADMIN_USUARIO, "paciente.demo.2", "jperez"],
    },
  });

  await UsuarioModel.create({
    nombreUsuario: SUPERADMIN_USUARIO,
    passwordHash,
    roles: [RolUsuario.SUPERADMIN],
    pacienteId: null,
    medicoId: null,
  });

  const pacienteDemo = await PacienteModel.findById(ids.pacienteDos).lean();
  if (pacienteDemo) {
    await UsuarioModel.create({
      nombreUsuario: pacienteDemo.usuario,
      passwordHash: await bcrypt.hash("paciente123", 10),
      roles: [RolUsuario.PACIENTE],
      pacienteId: pacienteDemo._id,
      medicoId: null,
    });
  }

  const medicoDemo = await MedicoModel.findOne({ usuario: "jperez" }).lean();
  if (medicoDemo) {
    await UsuarioModel.create({
      nombreUsuario: medicoDemo.usuario,
      passwordHash: await bcrypt.hash("medico123", 10),
      roles: [RolUsuario.MEDICO],
      pacienteId: null,
      medicoId: medicoDemo._id,
    });
  }

  console.log("Usuarios demo insertados:");
  console.log(`- Superadmin: ${SUPERADMIN_USUARIO} / ${SUPERADMIN_PASSWORD}`);
  if (pacienteDemo) {
    console.log("- Paciente demo: paciente.demo.2 / paciente123");
  }
  if (medicoDemo) {
    console.log("- Medico demo: jperez / medico123");
  }
}

seedUsuarios()
  .catch((error) => {
    console.error("Error al cargar usuarios demo:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await UsuarioModel.db.close();
  });
