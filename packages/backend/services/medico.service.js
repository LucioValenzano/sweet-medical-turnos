import mongoose from "mongoose";
import Medico from "../domain/entities/Medico.js";
import Especialidad from "../domain/entities/Especialidad.js";
import Practica from "../domain/entities/Practica.js";
import Sede from "../domain/entities/Sede.js";
import DisponibilidadHoraria from "../domain/entities/DisponibilidadHoraria.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import medicoRepository from "../repository/medico.repository.js";

export class MedicoService {
  constructor({ medicoRepositoryInstance = medicoRepository } = {}) {
    this.medicoRepository = medicoRepositoryInstance;
  }

  async crearMedico(payload) {
    const medico = this.#crearEntidadMedico(payload);

    const medicoGuardado = await this.medicoRepository.save(
      this.#serializar(medico),
    );

    return medicoGuardado;
  }

  async obtenerMedicoPorId(id) {
    this.#validarMedicoId(id);

    const medico = await this.medicoRepository.findById(id);

    if (!medico) {
      throw new NotFoundError(Errores.MEDICO.NO_ENCONTRADO);
    }

    return medico;
  }

  async obtenerEntidadMedicoPorId(id) {
    this.#validarMedicoId(id);

    const medicoPersistido = await this.medicoRepository.findById(id);

    if (!medicoPersistido) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    return this.#reconstruirEntidadMedico(medicoPersistido);
  }

  async guardarDisponibilidades(medicoId, disponibilidades) {
    const disponibilidadesPersistidas = (disponibilidades ?? []).map((d) =>
      this.#serializarDisponibilidad(d),
    );

    return await this.medicoRepository.update(medicoId, {
      disponibilidades: disponibilidadesPersistidas,
    });
  }

  async buscarMedicos(filtros = {}) {
    const medicos = await this.medicoRepository.findAll();

    const filtrosActivos = Object.entries(filtros).filter(
      ([, valor]) => valor !== undefined && valor !== null && valor !== "",
    );

    if (filtrosActivos.length === 0) {
      return medicos;
    }

    return medicos.filter((medico) =>
      filtrosActivos.every(([campo, valor]) =>
        this.#coincideCampo(medico, campo, valor),
      ),
    );
  }

  async actualizarMedico(id, payload) {
    const medicoExistente = await this.obtenerEntidadMedicoPorId(id);

    const datosActualizados = {
      usuario: this.#obtenerValor(
        payload,
        "usuario",
        medicoExistente.usuario,
      ),
      matricula: this.#obtenerValor(
        payload,
        "matricula",
        medicoExistente.matricula,
      ),
      nombre: this.#obtenerValor(
        payload,
        "nombre",
        medicoExistente.nombre,
      ),
    };

    if (Object.hasOwn(payload, "especialidades")) {
      datosActualizados.especialidades = payload.especialidades.map(
        (especialidad) => this.#crearEspecialidad(especialidad),
      );
    }

    if (Object.hasOwn(payload, "practicas")) {
      datosActualizados.practicas = payload.practicas.map(
        (practica) => this.#crearPractica(practica),
      );
    }

    if (Object.hasOwn(payload, "sedes")) {
      datosActualizados.sedes = payload.sedes.map(
        (sede) => this.#crearSede(sede),
      );
    }

    const medicoActualizado = await this.medicoRepository.update(
      id,
      datosActualizados,
    );

    if (Object.hasOwn(payload, "especialidades") || Object.hasOwn(payload, "practicas")) {
      await this.#regenerarTurnosPorCambioDeServicios(id);
    }

    return medicoActualizado;
  }

  async eliminarMedico(id) {
    this.#validarMedicoId(id);
    await this.obtenerMedicoPorId(id);
    await this.medicoRepository.deleteById(id);
    return { message: "Médico eliminado correctamente" };
  }

  async consultarDisponibilidadPorServicio(medicoId, filtros = {}) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    const servicio = this.#resolverServicioMedico(medico, filtros);

    return {
      medicoId: medico.id,
      nombre: medico.nombre,
      servicio,
      disponibilidades: medico.disponibilidades.map((disponibilidad) =>
        this.#serializarDisponibilidadConsulta(disponibilidad),
      ),
    };
  }

  // especialidades

  async obtenerEspecialidades(medicoId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    return medico.especialidades;
  }

  async agregarEspecialidad(medicoId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const yaExiste = medico.especialidades.some(
      (e) => e.nombre.toLowerCase() === datos.nombre.toLowerCase(),
    );

    if (yaExiste) {
      throw new BadRequestError(Errores.ESPECIALIDAD.ENCONTRADO);
    }

    const especialidad = this.#crearEspecialidad(datos);

    const medicoActualizado = await this.medicoRepository.agregarEspecialidad(
      medicoId,
      especialidad,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  async actualizarEspecialidad(medicoId, especialidadId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const especialidadExistente = medico.especialidades.find(
      (e) => String(e._id) === String(especialidadId),
    );

    if (!especialidadExistente) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    const datosActualizados = {
      duracionTurnoEnMins: Object.hasOwn(datos, "duracionTurnoEnMins")
        ? this.#normalizarDuracionServicio(datos.duracionTurnoEnMins)
        : especialidadExistente.duracionTurnoEnMins,
      costoConsulta: this.#obtenerValor(
        datos,
        "costoConsulta",
        especialidadExistente.costoConsulta,
      ),
    };

    const medicoActualizado = await this.medicoRepository.actualizarEspecialidad(
      medicoId,
      especialidadId,
      datosActualizados,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  async eliminarEspecialidad(medicoId, especialidadId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const existe = medico.especialidades.some(
      (e) => String(e._id) === String(especialidadId),
    );

    if (!existe) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    const medicoActualizado = await this.medicoRepository.eliminarEspecialidad(
      medicoId,
      especialidadId,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  // practicas

  async obtenerPracticas(medicoId) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);
    return medico.practicas;
  }

  async agregarPractica(medicoId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const yaExiste = medico.practicas.some(
      (p) => p.codigo.toLowerCase() === datos.codigo.toLowerCase(),
    );

    if (yaExiste) {
      throw new BadRequestError(Errores.PRACTICA.ENCONTRADO);
    }

    const practica = this.#crearPractica(datos);

    const medicoActualizado = await this.medicoRepository.agregarPractica(
      medicoId,
      practica,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  async actualizarPractica(medicoId, practicaId, datos) {
    const medico = await this.#obtenerMedicoOFallar(medicoId);

    const practicaExistente = medico.practicas.find(
      (p) => String(p._id) === String(practicaId),
    );

    if (!practicaExistente) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    const datosActualizados = {
      duracionTurnoEnMins: Object.hasOwn(datos, "duracionTurnoEnMins")
        ? this.#normalizarDuracionServicio(datos.duracionTurnoEnMins)
        : practicaExistente.duracionTurnoEnMins,
      costo: this.#obtenerValor(
        datos,
        "costo",
        practicaExistente.costo,
      ),
    };

    const medicoActualizado = await this.medicoRepository.actualizarPractica(
      medicoId,
      practicaId,
      datosActualizados,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  async eliminarPractica(medicoId, practicaId) {
    const medico = await this.obtenerEntidadMedicoPorId(medicoId);

    const existe = medico.practicas.some(
      (p) => String(p._id) === String(practicaId),
    );

    if (!existe) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    const medicoActualizado = await this.medicoRepository.eliminarPractica(
      medicoId,
      practicaId,
    );

    await this.#regenerarTurnosPorCambioDeServicios(medicoId);

    return medicoActualizado;
  }

  #crearEntidadMedico(payload) {
    const { usuario, matricula, nombre } = payload;

    if (!usuario || !matricula || !nombre) {
      throw new BadRequestError(Errores.MEDICO.CAMPO_REQUERIDO);
    }

    const medico = new Medico(usuario, matricula, nombre);

    for (const especialidad of payload.especialidades ?? []) {
      medico.agregarEspecialidad(
        this.#crearEspecialidad(especialidad),
      );
    }

    for (const practica of payload.practicas ?? []) {
      medico.agregarPractica(
        this.#crearPractica(practica),
      );
    }

    for (const sede of payload.sedes ?? []) {
      medico.agregarSede(
        this.#crearSede(sede),
      );
    }

    return medico;
  }

  #crearEspecialidad(data) {
    return new Especialidad(
      data.nombre,
      this.#normalizarDuracionServicio(data.duracionTurnoEnMins),
      data.costoConsulta,
    );
  }

  #crearPractica(data) {
    return new Practica(
      data.codigo,
      data.nombre,
      this.#normalizarDuracionServicio(data.duracionTurnoEnMins),
      data.costo,
    );
  }

  #crearSede(data) {
    return new Sede(
      data.nombre,
      data.direccion,
    );
  }

  #obtenerValor(payload, key, valorActual) {
    if (Object.hasOwn(payload, key)) {
      return payload[key];
    }

    return valorActual;
  }

  #normalizarDuracionServicio(valor) {
    const duracion = Number(valor);
    return Number.isInteger(duracion) && duracion > 0 ? duracion : 30;
  }

  async #regenerarTurnosPorCambioDeServicios(medicoId) {
    const { turnoService } = await import("./turno.service.js");
    turnoService.regenerarTurnosPorCambioDisponibilidadAsync(medicoId);
  }

  #coincideCampo(medico, campo, valorEsperado) {
    const valorNormalizado = String(valorEsperado).toLowerCase();

    const valores = this.#obtenerValoresPorRuta(
      medico,
      campo.split("."),
    );

    return valores.some((valor) =>
      String(valor).toLowerCase().includes(valorNormalizado),
    );
  }

  #obtenerValoresPorRuta(origen, ruta) {
    if (origen === null || origen === undefined) {
      return [];
    }

    if (ruta.length === 0) {
      if (Array.isArray(origen)) {
        return origen.flatMap((item) =>
          this.#obtenerValoresPorRuta(item, []),
        );
      }

      if (typeof origen === "object") {
        return Object.values(origen).flatMap((valor) =>
          this.#obtenerValoresPorRuta(valor, []),
        );
      }

      return [origen];
    }

    const [segmentoActual, ...restoRuta] = ruta;

    if (Array.isArray(origen)) {
      return origen.flatMap((item) =>
        this.#obtenerValoresPorRuta(item, ruta),
      );
    }

    if (typeof origen === "object") {
      return this.#obtenerValoresPorRuta(
        origen[segmentoActual],
        restoRuta,
      );
    }

    return [];
  }

  // este metodo es solo para correr los test, cuando integremos vuela
  async #obtenerMedicoOFallar(medicoId) {
    const medicoPersistido = await this.medicoRepository.findById(medicoId);
    if (!medicoPersistido) throw new NotFoundError(Errores.MEDICO.NO_ENCONTRADO);
    return this.#reconstruirEntidadMedico(medicoPersistido);
  }

  #reconstruirEntidadMedico(medicoPersistido) {
    const medico = new Medico(
        medicoPersistido.usuario,
        medicoPersistido.matricula,
        medicoPersistido.nombre,
      );
   
    medico.id = String(medicoPersistido._id);

    for (const especialidadPersistida of medicoPersistido.especialidades ?? []) {
      medico.agregarEspecialidad(
        this.#reconstruirEspecialidad(especialidadPersistida),
      );
    }

    for (const practicaPersistida of medicoPersistido.practicas ?? []) {
      medico.agregarPractica(
        this.#reconstruirPractica(practicaPersistida),
      );
    }

    for (const sedePersistida of medicoPersistido.sedes ?? []) {
      medico.agregarSede(
        this.#reconstruirSede(sedePersistida),
      );
    }

    for (const disponibilidadPersistida of medicoPersistido.disponibilidades ?? []) {
      medico.definirDisponibilidad(
        this.#reconstruirDisponibilidad(disponibilidadPersistida, medico.sedes),
      );
    }

    return medico;
  }

  #reconstruirEspecialidad(especialidadPersistida) {
    const especialidad = new Especialidad(
      especialidadPersistida.nombre,
      especialidadPersistida.duracionTurnoEnMins,
      especialidadPersistida.costoConsulta,
    );

    especialidad.id = String(especialidadPersistida._id ?? "");
    especialidad._id = especialidadPersistida._id;

    return especialidad;
  }

  #reconstruirPractica(practicaPersistida) {
    const practica = new Practica(
      practicaPersistida.codigo,
      practicaPersistida.nombre,
      practicaPersistida.duracionTurnoEnMins,
      practicaPersistida.costo,
    );

    practica.id = String(practicaPersistida._id ?? "");
    practica._id = practicaPersistida._id;

    return practica;
  }

  #reconstruirSede(sedePersistida) {
    const sede = new Sede(
      sedePersistida.nombre,
      sedePersistida.direccion,
    );

    sede.id = String(sedePersistida._id ?? "");
    sede._id = sedePersistida._id;

    return sede;
  }

  #reconstruirDisponibilidad(disponibilidadPersistida, sedes = []) {
    const diaSemana = this.#diaSemanaDesdePersistencia(disponibilidadPersistida.diaSemana);
    const sede = sedes.find(
      (sedeActual) => sedeActual.nombre === disponibilidadPersistida.sede,
    ) ?? disponibilidadPersistida.sede;

    return new DisponibilidadHoraria(
      diaSemana,
      disponibilidadPersistida.horaDesde,
      disponibilidadPersistida.horaHasta,
      sede,
    );
  }

  #serializar(medico) {
    return {
      usuario: medico.usuario,
      matricula: medico.matricula,
      nombre: medico.nombre,
      especialidades: medico.especialidades,
      practicas: medico.practicas,
      sedes: medico.sedes,
      disponibilidades: medico.disponibilidades,
    };
  }

  #validarMedicoId(medicoId) {
    if (
      typeof medicoId !== "string" ||
      medicoId.trim() === "" ||
      medicoId === "null" ||
      !mongoose.isValidObjectId(medicoId)
    ) {
      throw new BadRequestError(Errores.MEDICO.ID_INVALIDO);
    }
  }

  #serializarDisponibilidad(disponibilidad) {
  return {
    diaSemana: this.#diaSemanaAPersistencia(disponibilidad.diaSemana),
    horaDesde: disponibilidad.horaDesde,
    horaHasta: disponibilidad.horaHasta,
    sede:
      typeof disponibilidad.sede === "object" && disponibilidad.sede !== null
        ? disponibilidad.sede.nombre
        : disponibilidad.sede,
  };
}

  #serializarDisponibilidadConsulta(disponibilidad) {
    const sede =
      typeof disponibilidad.sede === "object" && disponibilidad.sede !== null
        ? disponibilidad.sede.nombre
        : disponibilidad.sede;

    return {
      diaSemana: disponibilidad.diaSemana,
      horaDesde: disponibilidad.horaDesde,
      horaHasta: disponibilidad.horaHasta,
      sede,
    };
  }

  #resolverServicioMedico(medico, filtros) {
    const especialidad =
      typeof filtros.especialidad === "string" ? filtros.especialidad.trim() : "";
    const practica = typeof filtros.practica === "string" ? filtros.practica.trim() : "";
    const codigoPractica =
      typeof filtros.codigoPractica === "string" ? filtros.codigoPractica.trim() : "";

    const buscaEspecialidad = especialidad !== "";
    const buscaPractica = practica !== "" || codigoPractica !== "";

    if (buscaEspecialidad === buscaPractica) {
      throw new BadRequestError(
        buscaEspecialidad && buscaPractica
          ? Errores.SERVICIO.FILTRO_INVALIDO
          : Errores.SERVICIO.NO_INDICADO,
      );
    }

    if (buscaEspecialidad) {
      const nombreBuscado = especialidad.toLowerCase();
      const especialidadMedico = medico.especialidades.find(
        (item) => String(item.nombre ?? "").trim().toLowerCase() === nombreBuscado,
      );

      if (!especialidadMedico) {
        throw new BadRequestError(Errores.AGENDA.MEDICO_NO_HABILITADO);
      }

      return {
        tipo: "ESPECIALIDAD",
        id: especialidadMedico.id ?? especialidadMedico._id,
        nombre: especialidadMedico.nombre,
        duracionTurnoEnMins: especialidadMedico.duracionTurnoEnMins,
        costoConsulta: especialidadMedico.costoConsulta,
      };
    }

    const codigoBuscado = codigoPractica.toLowerCase();
    const nombrePracticaBuscado = practica.toLowerCase();
    const practicaMedico = medico.practicas.find((item) => {
      const coincideCodigo =
        codigoBuscado !== "" &&
        String(item.codigo ?? "").trim().toLowerCase() === codigoBuscado;
      const coincideNombre =
        nombrePracticaBuscado !== "" &&
        String(item.nombre ?? "").trim().toLowerCase() === nombrePracticaBuscado;

      return coincideCodigo || coincideNombre;
    });

    if (!practicaMedico) {
      throw new BadRequestError(Errores.AGENDA.MEDICO_NO_HABILITADO);
    }

    return {
      tipo: "PRACTICA",
      id: practicaMedico.id ?? practicaMedico._id,
      codigo: practicaMedico.codigo,
      nombre: practicaMedico.nombre,
      duracionTurnoEnMins: practicaMedico.duracionTurnoEnMins,
      costo: practicaMedico.costo,
    };
  }

  #diaSemanaAPersistencia(diaSemana) {
    if (typeof diaSemana === "number") {
      return diaSemana;
    }

    const mapa = {
      DOMINGO: 0,
      LUNES: 1,
      MARTES: 2,
      MIERCOLES: 3,
      JUEVES: 4,
      VIERNES: 5,
      SABADO: 6,
    };

    return mapa[diaSemana];
  }

  #diaSemanaDesdePersistencia(diaSemana) {
    if (typeof diaSemana === "string") {
      return diaSemana;
    }

    const mapa = [
      "DOMINGO",
      "LUNES",
      "MARTES",
      "MIERCOLES",
      "JUEVES",
      "VIERNES",
      "SABADO",
    ];

    return mapa[diaSemana];
  }
}

export default new MedicoService();
