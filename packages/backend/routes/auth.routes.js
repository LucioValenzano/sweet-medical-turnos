import { Router } from "express";
import authController from "../controllers/auth.controller.js";
import { authenticate, requireSuperadmin } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/login", authController.login);
authRouter.post("/register", authController.registrarPaciente);
authRouter.post("/medico", ...requireSuperadmin, authController.crearMedico);
authRouter.post("/reiniciar-password", ...requireSuperadmin, authController.reiniciarPassword);
authRouter.get("/me", authenticate, authController.me);

export default authRouter;
