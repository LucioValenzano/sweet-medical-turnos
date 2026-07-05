import express from "express"
import { TurnoController } from "../controllers/turno.controller.js"
import { TurnoService } from "../services/turno.service.js"
import { TurnoRepository } from "../repository/turno.repository.js"
import { authenticate, authorizeRoles, requireSuperadmin } from "../middlewares/auth.middleware.js"
import { RolUsuario } from "../domain/enums/RolUsuario.js"

const router = express.Router()

const turnoRepository = new TurnoRepository()
const turnoService = new TurnoService({ turnoRepository })
const turnoController = new TurnoController({ turnoService })

const requireGestionTurnos = [
  authenticate,
  authorizeRoles(RolUsuario.SUPERADMIN, RolUsuario.MEDICO),
];

const requirePaciente = authorizeRoles(RolUsuario.PACIENTE, RolUsuario.SUPERADMIN);
const requirePacienteOMedico = authorizeRoles(
  RolUsuario.PACIENTE,
  RolUsuario.MEDICO,
  RolUsuario.SUPERADMIN,
);
const requireMedico = authorizeRoles(RolUsuario.MEDICO, RolUsuario.SUPERADMIN);

router.get("/", ...requireGestionTurnos, turnoController.buscarTurnos);
router.get("/disponibles", turnoController.buscarDisponibles);
router.get("/historial", requirePaciente, turnoController.historialPaciente);
router.patch("/:turnoId/reservar", requirePaciente, turnoController.reservar);
router.patch("/:turnoId/cancelar", requirePacienteOMedico, turnoController.cancelar);
router.patch("/:turnoId/confirmar", requireMedico, turnoController.confirmar);
router.patch("/:turnoId/realizar", requireMedico, turnoController.realizar);
router.post("/generar-disponibles", ...requireSuperadmin, turnoController.generarDisponibles);
router.post("/generar-nuevos-disponibles", ...requireSuperadmin, turnoController.regenerarPorCambioDisponibilidad);

export default router
