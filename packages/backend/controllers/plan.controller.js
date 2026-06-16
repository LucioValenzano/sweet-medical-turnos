import planService from "../services/plan.service.js";

class PlanController {
  listar = async (req, res, next) => {
    try {
      res.status(200).json({
        status: "success",
        data: await planService.listarPlanes(),
      });
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req, res, next) => {
    try {
      res.status(200).json({
        status: "success",
        data: await planService.obtenerPlanPorId(req.params.id),
      });
    } catch (error) {
      next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      res.status(201).json({
        status: "success",
        data: await planService.crearPlan(req.body),
      });
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      res.status(200).json({
        status: "success",
        data: await planService.actualizarPlan(req.params.id, req.body),
      });
    } catch (error) {
      next(error);
    }
  };

  eliminar = async (req, res, next) => {
    try {
      const resultado = await planService.eliminarPlan(req.params.id);
      res.status(200).json({ status: "success", ...resultado });
    } catch (error) {
      next(error);
    }
  };
}

export default new PlanController();
