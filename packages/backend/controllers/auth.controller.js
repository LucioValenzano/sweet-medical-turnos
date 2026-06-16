import authService from "../services/auth.service.js";

class AuthController {
  login = async (req, res, next) => {
    try {
      const sesion = await authService.login(req.body);
      res.status(200).json(sesion);
    } catch (error) {
      next(error);
    }
  };

  registrarPaciente = async (req, res, next) => {
    try {
      const sesion = await authService.registrarPaciente(req.body);
      res.status(201).json(sesion);
    } catch (error) {
      next(error);
    }
  };

  crearMedico = async (req, res, next) => {
    try {
      const resultado = await authService.crearMedico(req.body);
      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  me = async (req, res, next) => {
    try {
      const usuario = await authService.obtenerSesion(req.user.id);
      res.status(200).json({ usuario });
    } catch (error) {
      next(error);
    }
  };

  reiniciarPassword = async (req, res, next) => {
    try {
      const resultado = await authService.reiniciarPassword(req.body);
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}

export default new AuthController();
