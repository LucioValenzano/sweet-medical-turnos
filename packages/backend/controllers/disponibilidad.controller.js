import disponibilidadService from "../services/disponibilidad.service.js";
import { Errores } from "../domain/enums/Messages.js";

class DisponibilidadController {
  obtener = (req, res) => {
    try {
      const disponibilidades = disponibilidadService.obtenerDisponibilidades(
        req.params.medicoId,
      );

      res.json(disponibilidades);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }

      res.status(400).json({ error: error.message });
    }
  };

  agregar = (req, res) => {
    try {
      const disponibilidades = disponibilidadService.agregarDisponibilidad(
        req.params.medicoId,
        req.body,
      );

      res.status(201).json(disponibilidades);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }

      res.status(400).json({ error: error.message });
    }
  };

  reemplazar = (req, res) => {
    try {
      const disponibilidades = disponibilidadService.reemplazarDisponibilidades(
        req.params.medicoId,
        req.body.disponibilidades,
      );

      res.json(disponibilidades);
    } catch (error) {
      if (error.message === Errores.ELEMENTO.NO_ENCONTRADO) {
        return res.status(404).json({ error: error.message });
      }

      res.status(400).json({ error: error.message });
    }
  };
}

export default new DisponibilidadController();
