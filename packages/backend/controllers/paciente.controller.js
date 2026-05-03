import pacienteService from "../services/paciente.service.js";
import { Errores } from "../domain/enums/Messages.js";

class PacienteController {
  buscar = (req, res) => {
    try {
      const pacientes = pacienteService.buscarPacientes(req.query);
      res.json(pacientes);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };

  obtenerPorId = (req, res) => {
    try {
      const paciente = pacienteService.obtenerPacientePorId(req.params.id);
      res.json(paciente);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  };

  crear = (req, res) => {
    try {
      const paciente = pacienteService.crearPaciente(req.body);
      res.status(201).json(paciente);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };

  actualizar = (req, res) => {
    try {
      const paciente = pacienteService.actualizarPaciente(req.params.id, req.body);
      res.json(paciente);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  };
}

export default new PacienteController();
