import pacienteService from "../services/paciente.service.js";

class PacienteController {
  buscar = async (req, res, next) => {
    try {
      const pacientes = await pacienteService.buscarPacientes(req.query);
      res.json(pacientes);
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req, res, next) => {
    try {
      const paciente = await pacienteService.obtenerPacientePorId(req.params.id);
      res.json(paciente);
    } catch (error) {
      next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const paciente = await pacienteService.crearPaciente(req.body);
      res.status(201).json(paciente);
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const paciente = await pacienteService.actualizarPaciente(req.params.id, req.body);
      res.json(paciente);
    } catch (error) {
      next(error);
    }
  };
}

export default new PacienteController();
