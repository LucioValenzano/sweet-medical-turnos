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

  // especialidades

  obtenerEspecialidades = async (req, res) => {
    try {
      const especialidades = await medicoService.obtenerEspecialidades(req.params.medicoId);
      res.json(especialidades);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  agregarEspecialidad = async (req, res) => {
    try {
      const medico = await medicoService.agregarEspecialidad(req.params.medicoId, req.body);
      res.status(201).json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === Errores.ELEMENTO.ENCONTRADO) {
        return res.status(409).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  actualizarEspecialidad = async (req, res) => {
    try {
      const medico = await medicoService.actualizarEspecialidad(
        req.params.medicoId,
        req.params.especialidadId,
        req.body
      );
      res.json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  eliminarEspecialidad = async (req, res) => {
    try {
      const medico = await medicoService.eliminarEspecialidad(
        req.params.medicoId,
        req.params.especialidadId
      );
      res.json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  // practicas

  obtenerPracticas = async (req, res) => {
    try {
      const practicas = await medicoService.obtenerPracticas(req.params.medicoId);
      res.json(practicas);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  agregarPractica = async (req, res) => {
    try {
      const medico = await medicoService.agregarPractica(req.params.medicoId, req.body);
      res.status(201).json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === Errores.ELEMENTO.ENCONTRADO) {
        return res.status(409).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  actualizarPractica = async (req, res) => {
    try {
      const medico = await medicoService.actualizarPractica(
        req.params.medicoId,
        req.params.practicaId,
        req.body
      );
      res.json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

  eliminarPractica = async (req, res) => {
    try {
      const medico = await medicoService.eliminarPractica(
        req.params.medicoId,
        req.params.practicaId
      );
      res.json(medico);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  };

}

export default new MedicoController();
