import medicoServiceDefault from "../services/medico.service.js";
import authService from "../services/auth.service.js";
import { Errores } from "../domain/enums/Messages.js";

export class MedicoController {
  constructor({ medicoService: service = medicoServiceDefault } = {}) {
    this.medicoService = service;
  }

  buscar = async (req, res, next) => {
    try {
      const medicos = await this.medicoService.buscarMedicos(req.query);
      res.json(medicos);
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req, res, next) => {
    try {
      const medico = await this.medicoService.obtenerMedicoPorId(
        req.params.medicoId,
      );
      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

  crear = async (req, res, next) => {
    try {
      const medico = await this.medicoService.crearMedico(req.body);
      res.status(201).json(medico);
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const medico = await this.medicoService.actualizarMedico(req.params.medicoId, req.body);

      try {
        await authService.sincronizarNombreUsuarioPerfil({
          medicoId: req.params.medicoId,
          nombreUsuario: medico.usuario,
        });
      } catch (syncError) {
        if (syncError.name !== "NotFoundError") {
          throw syncError;
        }
      }

      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

  eliminar = async (req, res, next) => {
    try {
      await authService.eliminarUsuarioPorPerfil({ medicoId: req.params.medicoId });
      const resultado = await this.medicoService.eliminarMedico(req.params.medicoId);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  };

  consultarDisponibilidadPorServicio = async (req, res, next) => {
    try {
      const resultado = await this.medicoService.consultarDisponibilidadPorServicio(
        req.params.medicoId,
        req.query,
      );
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  };

  // especialidades

  obtenerEspecialidades = async (req, res, next) => {
    try {
      const especialidades = await this.medicoService.obtenerEspecialidades(req.params.medicoId);
      res.json(especialidades);
    } catch (error) {
        next(error);
      }
  };

  agregarEspecialidad = async (req, res, next) => {
    try {
      const medico = await this.medicoService.agregarEspecialidad(req.params.medicoId, req.body);
      res.status(201).json(medico);
    } catch (error) {
        next(error);
      }
  };

  actualizarEspecialidad = async (req, res, next) => {
    try {
      const medico = await this.medicoService.actualizarEspecialidad(
        req.params.medicoId,
        req.params.especialidadId,
        req.body
      );
      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

  eliminarEspecialidad = async (req, res, next) => {
    try {
      const medico = await this.medicoService.eliminarEspecialidad(
        req.params.medicoId,
        req.params.especialidadId
      );
      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

  // practicas

  obtenerPracticas = async (req, res, next) => {
    try {
      const practicas = await this.medicoService.obtenerPracticas(req.params.medicoId);
      res.json(practicas);
    } catch (error) {
        next(error);
      }
  };

  agregarPractica = async (req, res, next) => {
    try {
      const medico = await this.medicoService.agregarPractica(req.params.medicoId, req.body);
      res.status(201).json(medico);
    } catch (error) {
        next(error);
      }
  };

  actualizarPractica = async (req, res, next) => {
    try {
      const medico = await this.medicoService.actualizarPractica(
        req.params.medicoId,
        req.params.practicaId,
        req.body
      );
      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

  eliminarPractica = async (req, res, next) => {
    try {
      const medico = await this.medicoService.eliminarPractica(
        req.params.medicoId,
        req.params.practicaId
      );
      res.json(medico);
    } catch (error) {
        next(error);
      }
  };

}

export default new MedicoController();
