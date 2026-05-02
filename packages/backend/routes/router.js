import express from "express"
import turnosRouter from "./turno.routes.js"
import medicoRouter from "./medico.routes.js"

const router = express.Router()

router.use('/v1/turnos', turnosRouter)
router.use("/v1/medicos", medicoRouter);

export default router