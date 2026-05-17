import disponibilidadService from "../services/disponibilidad.service.js";
import { Errores } from "../domain/enums/Messages.js";

class DisponibilidadController {
  obtener = async (req, res, next) => {
    try {
      const disponibilidades = await disponibilidadService.obtenerDisponibilidades(
        req.params.medicoId,
      );

      res.status(200).json(disponibilidades);
    } 
    catch (error) {
      return next(error);
    }
  };

  agregar = async (req, res, next) => {
    try {
      const disponibilidades = await disponibilidadService.agregarDisponibilidad(
        req.params.medicoId,
        req.body,
      );

      res.status(201).json(disponibilidades);
    } 
    catch (error) {
      return next(error);
    }
  };

  reemplazar = async (req, res, next) => {
    try {
      const disponibilidades = await disponibilidadService.reemplazarDisponibilidades(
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
