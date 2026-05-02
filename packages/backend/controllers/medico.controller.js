import medicoService from "../services/medico.service.js";
import { Errores } from "../domain/enums/Messages.js";

class MedicoController {
  buscar = (req, res) => {
    try {
      const medicos = medicoService.buscarMedicos(req.query);
      res.json(medicos);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };

  obtenerPorId = (req, res) => {
    try {
      const medico = medicoService.obtenerMedicoPorId(req.params.id);
      res.json(medico);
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
      const medico = medicoService.crearMedico(req.body);
      res.status(201).json(medico);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };

  actualizar = (req, res) => {
    try {
      const medico = medicoService.actualizarMedico(req.params.id, req.body);
      res.json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        res.status(404).json({ error: error.message });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  };
}

export default new MedicoController();
