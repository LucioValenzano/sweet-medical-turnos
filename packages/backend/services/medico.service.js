import { randomUUID } from "node:crypto";
import Medico from "../domain/entities/Medico.js";
import Especialidad from "../domain/entities/Especialidad.js";
import Practica from "../domain/entities/Practica.js";
import Sede from "../domain/entities/Sede.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import medicoRepository from "../repository/medico.repository.js";

export class MedicoService {
  constructor({ medicoRepository }) {
    this.medicoRepository = medicoRepository;
    this.medicos = new Map();
  }

  crearMedico(payload) {
    const medico = this.#crearEntidadMedico(payload);
    medico.id = randomUUID();
    this.medicos.set(medico.id, medico);
    return this.#serializar(medico);
  }

  obtenerMedicoPorId(id) {
    const medico = this.medicos.get(id);

    if (!medico) {
      throw new NotFoundError(Errores.MEDICO.NO_ENCONTRADO);  
    }

    return this.#serializar(medico);
  }

  async obtenerEntidadMedicoPorId(id) {
    const medico = await medicoRepository.findById(id);

    if (!medico) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    return medico;
  }

  buscarMedicos(filtros = {}) {
    const medicos = Array.from(this.medicos.values()).map((medico) => this.#serializar(medico));
    const filtrosActivos = Object.entries(filtros).filter(
      ([, valor]) => valor !== undefined && valor !== null && valor !== "",
    );

    if (filtrosActivos.length === 0) {
      return medicos;
    }

    return medicos.filter((medico) =>
      filtrosActivos.every(([campo, valor]) => this.#coincideCampo(medico, campo, valor)),
    );
  }

  actualizarMedico(id, payload) {
    const medicoExistente = this.medicos.get(id);
    if (!medicoExistente) {
      throw new NotFoundError(Errores.MEDICO.NO_ENCONTRADO);
    }

    medicoExistente.usuario = this.#obtenerValor(payload, "usuario", medicoExistente.usuario);
    medicoExistente.matricula = this.#obtenerValor(payload, "matricula", medicoExistente.matricula);
    medicoExistente.nombre = this.#obtenerValor(payload, "nombre", medicoExistente.nombre);

    if (Object.hasOwn(payload, "especialidades")) {
      medicoExistente.especialidades = [];
      for (const especialidad of payload.especialidades ?? []) {
        medicoExistente.agregarEspecialidad(this.#crearEspecialidad(especialidad));
      }
    }

    if (Object.hasOwn(payload, "practicas")) {
      medicoExistente.practicas = [];
      for (const practica of payload.practicas ?? []) {
        medicoExistente.agregarPractica(this.#crearPractica(practica));
      }
    }

    if (Object.hasOwn(payload, "sedes")) {
      medicoExistente.sedes = [];
      for (const sede of payload.sedes ?? []) {
        medicoExistente.agregarSede(this.#crearSede(sede));
      }
    }

    return this.#serializar(medicoExistente);
  }

  // especialidades

  async obtenerEspecialidades(medicoId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    return medico.especialidades;
  }

  async agregarEspecialidad(medicoId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const yaExiste = medico.especialidades.some(
        (e) => e.nombre.toLowerCase() === datos.nombre.toLowerCase());
    if (yaExiste) throw new BadRequestError(Errores.ESPECIALIDAD.ENCONTRADO);

    const especialidad = this.#crearEspecialidad(datos);

    return this.medicoRepository.agregarEspecialidad(medicoId, especialidad);
  }

  async actualizarEspecialidad(medicoId, especialidadId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const especialidadExistente = medico.especialidades.find((e) => String(e._id) === String(especialidadId));

    if (!especialidadExistente) throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);

    const datosActualizados = {
      duracionTurnoEnMins: this.#obtenerValor(datos, "duracionTurnoEnMins", especialidadExistente.duracionTurnoEnMins),
      costoConsulta: this.#obtenerValor(datos, "costoConsulta", especialidadExistente.costoConsulta),
    };
    
    return this.medicoRepository.actualizarEspecialidad(medicoId, especialidadId, datosActualizados);
  }

  async eliminarEspecialidad(medicoId, especialidadId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const existe = medico.especialidades.some((e) => String(e._id) === String(especialidadId));
    if (!existe) throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);

    return this.medicoRepository.eliminarEspecialidad(medicoId, especialidadId);
  }

  // practicas

  async obtenerPracticas(medicoId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    return medico.practicas;
  }

  async agregarPractica(medicoId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const yaExiste = medico.practicas.some((p) => p.codigo.toLowerCase() === datos.codigo.toLowerCase());
    if (yaExiste) throw new BadRequestError(Errores.PRACTICA.ENCONTRADO);

    const practica = this.#crearPractica(datos);

    return this.medicoRepository.agregarPractica(medicoId, practica);
  }

  async actualizarPractica(medicoId, practicaId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const practicaExistente = medico.practicas.find((p) => String(p._id) === String(practicaId));
    if (!practicaExistente) throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);

    const datosActualizados = {
      duracionTurnoEnMins: this.#obtenerValor(datos, "duracionTurnoEnMins", practicaExistente.duracionTurnoEnMins),
      costo: this.#obtenerValor(datos, "costo", practicaExistente.costo),
    };
    
    return this.medicoRepository.actualizarPractica(medicoId, practicaId, datosActualizados);
  }

  async eliminarPractica(medicoId, practicaId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    const existe = medico.practicas.some((p) => String(p._id) === String(practicaId));
    if (!existe) throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);

    return this.medicoRepository.eliminarPractica(medicoId, practicaId);
  }

  #crearEntidadMedico(payload) {
    const { usuario, matricula, nombre } = payload;
    if (!usuario || !matricula || !nombre) {
      throw new BadRequestError(Errores.MEDICO.CAMPO_REQUERIDO);
    }

    const medico = new Medico(usuario, matricula, nombre);

    for (const especialidad of payload.especialidades ?? []) {
      medico.agregarEspecialidad(this.#crearEspecialidad(especialidad));
    }

    for (const practica of payload.practicas ?? []) {
      medico.agregarPractica(this.#crearPractica(practica));
    }

    for (const sede of payload.sedes ?? []) {
      medico.agregarSede(this.#crearSede(sede));
    }

    return medico;
  }

  #crearEspecialidad(data) {
    return new Especialidad(data.nombre, data.duracionTurnoEnMins, data.costoConsulta);
  }

  #crearPractica(data) {
    return new Practica(data.codigo, data.nombre, data.duracionTurnoEnMins, data.costo);
  }

  #crearSede(data) {
    return new Sede(data.nombre, data.direccion);
  }

  #obtenerValor(payload, key, valorActual) {
    if (Object.hasOwn(payload, key)) {
      return payload[key];
    }
    return valorActual;
  }

  #coincideCampo(medico, campo, valorEsperado) {
    const valorNormalizado = String(valorEsperado).toLowerCase();
    const valores = this.#obtenerValoresPorRuta(medico, campo.split("."));

    return valores.some((valor) => String(valor).toLowerCase().includes(valorNormalizado));
  }

  #obtenerValoresPorRuta(origen, ruta) {
    if (origen === null || origen === undefined) {
      return [];
    }

    if (ruta.length === 0) {
      if (Array.isArray(origen)) {
        return origen.flatMap((item) => this.#obtenerValoresPorRuta(item, []));
      }

      if (typeof origen === "object") {
        return Object.values(origen).flatMap((valor) => this.#obtenerValoresPorRuta(valor, []));
      }

      return [origen];
    }

    const [segmentoActual, ...restoRuta] = ruta;

    if (Array.isArray(origen)) {
      return origen.flatMap((item) => this.#obtenerValoresPorRuta(item, ruta));
    }

    if (typeof origen === "object") {
      return this.#obtenerValoresPorRuta(origen[segmentoActual], restoRuta);
    }

    return [];
  }

  // este metodo es solo para correr los test, cuando integremos vuela
  async #obtenerMedicoOFallar(medicoId) {
    const medico = await this.medicoRepository.findById(medicoId);
    if (!medico) throw new NotFoundError(Errores.MEDICO.NO_ENCONTRADO);
    return medico;
  }

  #serializar(medico) {
    return {
      id: medico.id,
      usuario: medico.usuario,
      matricula: medico.matricula,
      nombre: medico.nombre,
      especialidades: medico.especialidades,
      practicas: medico.practicas,
      sedes: medico.sedes,
      disponibilidades: medico.disponibilidades,
    };
  }
}

export default new MedicoService({ medicoRepository });
