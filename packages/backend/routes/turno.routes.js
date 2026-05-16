import express from "express"
import { TurnoController } from "../controllers/turno.controller.js"
import { TurnoService } from "../services/turno.service.js"
import { TurnoRepository } from "../repository/turno.repository.js"

const router = express.Router()

const turnoRepository = new TurnoRepository()
const turnoService = new TurnoService({ turnoRepository })
const turnoController = new TurnoController({ turnoService })

router.get("/", turnoController.listar); // hace lo mismo que el de abajo
router.get("/disponibles", turnoController.buscarDisponibles);
router.patch("/:turnoId/reservar", turnoController.reservar);
router.patch("/:turnoId/cancelar", turnoController.cancelar);
router.post("/generar-disponibles", turnoController.generarDisponibles);
router.post("/generar-nuevos-disponibles", turnoController.regenerarPorCambioDisponibilidad);

export default router
