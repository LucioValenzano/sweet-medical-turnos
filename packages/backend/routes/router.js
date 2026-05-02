import express from "express"
import turnosRouter from "./turno.routes.js"

const router = express.Router()

router.use('/v1/turnos', turnosRouter)

export default router