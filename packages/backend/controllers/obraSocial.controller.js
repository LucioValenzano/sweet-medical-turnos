import obraSocialService from "../services/obraSocial.service.js";

class ObraSocialController {
  listar = async (req, res, next) => {
    try {
      res.status(200).json({
        status: "success",
        data: await obraSocialService.listarObrasSociales(),
      });
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req, res, next) => {
    try {
      res.status(200).json({
        status: "success",
        data: await obraSocialService.obtenerObraSocialPorId(req.params.id),
      });
    } catch (error) {
      next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      res.status(201).json({
        status: "success",
        data: await obraSocialService.crearObraSocial(req.body),
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ObraSocialController();
