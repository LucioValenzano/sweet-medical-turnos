import { randomUUID } from "node:crypto";
import Medico from "../domain/entities/Medico.js";
import Especialidad from "../domain/entities/Especialidad.js";
import Practica from "../domain/entities/Practica.js";
import Sede from "../domain/entities/Sede.js";
import DisponibilidadHoraria from "../domain/entities/DisponibilidadHoraria.js";
import { Errores } from "../domain/enums/Messages.js";
import { NotFoundError } from "../errors/AppError.js";

class MedicoService {
  constructor() {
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
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    return this.#serializar(medico);
  }

  obtenerEntidadMedicoPorId(id) {
    const medico = this.medicos.get(id);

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
      throw new Error(Errores.ELEMENTO.NO_ENCONTRADO);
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

    if (Object.hasOwn(payload, "disponibilidades")) {
      medicoExistente.disponibilidades = [];
      for (const disponibilidad of payload.disponibilidades ?? []) {
        medicoExistente.definirDisponibilidad(this.#crearDisponibilidad(disponibilidad));
      }
    }

    return this.#serializar(medicoExistente);
  }

  #crearEntidadMedico(payload) {
    const { usuario, matricula, nombre } = payload;
    if (!usuario || !matricula || !nombre) {
      throw new Error("usuario, matricula y nombre son obligatorios");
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

    for (const disponibilidad of payload.disponibilidades ?? []) {
      medico.definirDisponibilidad(this.#crearDisponibilidad(disponibilidad));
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

  #crearDisponibilidad(data) {
    return new DisponibilidadHoraria(data.diaSemana, data.horaDesde, data.horaHasta);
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

export default new MedicoService();
