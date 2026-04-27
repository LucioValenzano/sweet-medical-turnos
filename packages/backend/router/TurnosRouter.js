import express from "express"
import { TurnoController } from "../controllers/TurnoController.js"
import { TurnoService } from "../services/TurnoService.js"
import { TurnoRepository } from "../repositories/TurnoRepository.js"

const router = express.Router()

const turnoRepository = new TurnoRepository()
const turnoService = new TurnoService({ turnoRepository })
const turnoController = new TurnoController({ turnoService })

router.route("/disponibles")
    .get(turnoController.buscarDisponibles.bind(turnoController))

export default router