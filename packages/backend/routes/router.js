import express from "express"
import turnosRouter from "./turno.routes.js"
import medicoRouter from "./medico.routes.js"
import pacienteRouter from "./paciente.routes.js"
import notificacionRouter from "./notificacion.routes.js"

const router = express.Router()

router.use('/v1/turnos', turnosRouter);
router.use("/v1/medicos", medicoRouter);
router.use("/v1/pacientes", pacienteRouter);
router.use("/v1/notificaciones", notificacionRouter);

export default router