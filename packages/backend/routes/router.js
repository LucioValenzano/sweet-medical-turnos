import express from "express"
import turnosRouter from "./TurnosRouter.js"

const router = express.Router()

router.use('/turnos', turnosRouter)

export default router