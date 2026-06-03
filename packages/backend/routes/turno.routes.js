import express from "express"
import { TurnoController } from "../controllers/turno.controller.js"
import { TurnoService } from "../services/turno.service.js"
import { TurnoRepository } from "../repository/turno.repository.js"

const router = express.Router()

const turnoRepository = new TurnoRepository()
const turnoService = new TurnoService({ turnoRepository })
const turnoController = new TurnoController({ turnoService })

router.get("/", turnoController.buscarTurnos);
router.get("/disponibles", turnoController.buscarDisponibles);
router.get("/historial", turnoController.historialPaciente);
router.patch("/:turnoId/reservar", turnoController.reservar);
router.patch("/:turnoId/cancelar", turnoController.cancelar);
router.patch("/:turnoId/realizar", turnoController.realizar);
router.post("/generar-disponibles", turnoController.generarDisponibles);
router.post("/generar-nuevos-disponibles", turnoController.regenerarPorCambioDisponibilidad);

export default router
