import express from "express"
import { TurnoController } from "../../../controllers/turno.controller.js"
import { TurnoService } from "../../../services/turno.service.js"
import { notFoundHandler } from "../../../middlewares/notFoundHandler.js"
import { errorHandler } from "../../../middlewares/errorHandler.js"

export function buildTestApp(turnoRepository) {
    const turnoService = new TurnoService({
        turnoRepository,
        planService: {
            obtenerPorId: async () => null,
        },
    })
    const turnoController = new TurnoController({ turnoService })

    const app = express()
    app.use(express.json())

    const router = express.Router()

    router.route("/disponibles")
      .get((req, res, next) =>
        turnoController.buscarDisponibles(req, res, next)
      )

    app.use("/v1/turnos", router)

    app.use(notFoundHandler)
    app.use(errorHandler)

    return app
}
