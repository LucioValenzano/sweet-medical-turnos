import express from "express"
import { TurnoController } from "../controllers/turno.controller.js"
import { TurnoService } from "../services/turno.service.js"
import { TurnoRepository } from "../repository/turno.repository.js"

const router = express.Router()

const turnoRepository = new TurnoRepository()
const turnoService = new TurnoService({ turnoRepository })
const turnoController = new TurnoController({ turnoService })

router.route("/disponibles")
    .get(turnoController.buscarDisponibles.bind(turnoController))

export default router
