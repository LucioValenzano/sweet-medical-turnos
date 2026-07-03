import express from "express"
import turnosRouter from "./turno.routes.js"
import buildMedicoRouter from "./medico.routes.js";
import pacienteRouter from "./paciente.routes.js"
import notificacionRouter from "./notificacion.routes.js"
import obraSocialRouter from "./obraSocial.routes.js"
import planRouter from "./plan.routes.js"
import authRouter from "./auth.routes.js"
import { requireAuthUnlessPublic } from "../middlewares/publicRoutes.middleware.js"

const router = express.Router()

router.use(requireAuthUnlessPublic);

router.use("/v1/auth", authRouter);

router.use('/v1/turnos', turnosRouter);
router.use("/v1/medicos", buildMedicoRouter());
router.use("/v1/pacientes", pacienteRouter);
router.use("/v1/notificaciones", notificacionRouter);
router.use("/v1/obras-sociales", obraSocialRouter);
router.use("/v1/planes", planRouter);

export default router;
