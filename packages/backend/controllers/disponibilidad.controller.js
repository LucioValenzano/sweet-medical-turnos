import disponibilidadService from "../services/disponibilidad.service.js";
import { Errores } from "../domain/enums/Messages.js";

class DisponibilidadController {
  obtener = (req, res, next) => {
    try {
      const disponibilidades = disponibilidadService.obtenerDisponibilidades(
        req.params.medicoId,
      );

      res.status(200).json(disponibilidades);
    } 
    catch (error) {
      return next(error);
    }
  };

  agregar = (req, res, next) => {
    try {
      const disponibilidades = disponibilidadService.agregarDisponibilidad(
        req.params.medicoId,
        req.body,
      );

      res.status(201).json(disponibilidades);
    } 
    catch (error) {
      return next(error);
    }
  };

  reemplazar = (req, res, next) => {
    try {
      const disponibilidades = disponibilidadService.reemplazarDisponibilidades(
        req.params.medicoId,
        req.body.disponibilidades,
      );

      res.status(200).json(disponibilidades);
    } 
    catch (error) {
      return next(error);
    }
  };
}

export default new DisponibilidadController();
