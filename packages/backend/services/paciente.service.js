import { randomUUID } from "node:crypto";
import Paciente from "../domain/entities/Paciente.js";
import { Errores } from "../domain/enums/Messages.js";

class PacienteService {
  constructor() {
    this.pacientes = new Map();
  }

  crearPaciente(payload) {
    const paciente = this.#crearEntidadPaciente(payload);
    paciente.id = randomUUID();
    this.pacientes.set(paciente.id, paciente);
    return this.#serializar(paciente);
  }

  obtenerPacientePorId(id) {
    const paciente = this.pacientes.get(id);
    if (!paciente) {
      throw new Error(Errores.ELEMENTO.NO_ENCONTRADO);
    }
    return this.#serializar(paciente);
  }

  buscarPacientes(filtros = {}) {
    const pacientes = Array.from(this.pacientes.values()).map((p) => this.#serializar(p));
    const filtrosActivos = Object.entries(filtros).filter(
      ([, valor]) => valor !== undefined && valor !== null && valor !== "",
    );

    if (filtrosActivos.length === 0) {
      return pacientes;
    }

    return pacientes.filter((paciente) =>
      filtrosActivos.every(([campo, valor]) => this.#coincideCampo(paciente, campo, valor)),
    );
  }

  actualizarPaciente(id, payload) {
    const existente = this.pacientes.get(id);
    if (!existente) {
      throw new Error(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    existente.usuario = this.#obtenerValor(payload, "usuario", existente.usuario);
    existente.dni = this.#obtenerValor(payload, "dni", existente.dni);
    existente.nombre = this.#obtenerValor(payload, "nombre", existente.nombre);
    existente.obraSocial = this.#obtenerValor(payload, "obraSocial", existente.obraSocial);
    existente.plan = this.#obtenerValor(payload, "plan", existente.plan);

    return this.#serializar(existente);
  }

  #crearEntidadPaciente(payload) {
    const { usuario, dni, nombre, obraSocial, plan } = payload;
    if (!usuario || dni === undefined || dni === null || dni === "" || !nombre || !obraSocial || !plan) {
      throw new Error("usuario, dni, nombre, obraSocial y plan son obligatorios");
    }

    return new Paciente(usuario, dni, nombre, obraSocial, plan);
  }

  #obtenerValor(payload, key, valorActual) {
    if (Object.hasOwn(payload, key)) {
      return payload[key];
    }
    return valorActual;
  }

  #coincideCampo(paciente, campo, valorEsperado) {
    const valorNormalizado = String(valorEsperado).toLowerCase();
    const valores = this.#obtenerValoresPorRuta(paciente, campo.split("."));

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

  #serializar(paciente) {
    return {
      id: paciente.id,
      usuario: paciente.usuario,
      dni: paciente.dni,
      nombre: paciente.nombre,
      obraSocial: paciente.obraSocial,
      plan: paciente.plan,
    };
  }
}

export default new PacienteService();
