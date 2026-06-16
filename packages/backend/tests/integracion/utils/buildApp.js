import express from "express"
import { TurnoController } from "../../../controllers/turno.controller.js"
import { TurnoService } from "../../../services/turno.service.js"
import { MedicoService } from "../../../services/medico.service.js";
import { MedicoController } from "../../../controllers/medico.controller.js";
import buildMedicoRouter from "../../../routes/medico.routes.js";
import { notFoundHandler } from "../../../middlewares/notFoundHandler.js"
import { errorHandler } from "../../../middlewares/errorHandler.js"
import { errorLogger } from "../../../middlewares/errorLogger.js";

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

export function buildMedicoTestApp(medicoRepository) {
  const medicoService = new MedicoService({ medicoRepositoryInstance: medicoRepository });
  const medicoController = new MedicoController({ medicoService });
  const app = express();

  app.use(express.json());
  app.use("/v1/medicos", buildMedicoRouter(medicoController, { secure: false }));
  app.use(notFoundHandler);
  app.use(errorLogger);
  app.use(errorHandler);
  
  return app;
}
