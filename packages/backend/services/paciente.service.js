import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { Errores } from "../domain/enums/Messages.js";
import { obraSocialService } from "./obraSocial.service.js";
import { planService } from "./plan.service.js";
import { PacienteRepository } from "../repository/paciente.repository.js";

class PacienteService {
  constructor({
    obraSocialService: obraSocialServiceDependency = obraSocialService,
    planService: planServiceDependency = planService,
    pacienteRepository = new PacienteRepository(),
  } = {}) {
    this.obraSocialService = obraSocialServiceDependency;
    this.planService = planServiceDependency;
    this.pacienteRepository = pacienteRepository;
  }

  async #obtenerCoberturaDefault() {
    return await this.obraSocialService.obtenerCoberturaSinCobertura();
  }

  async crearPaciente(payload) {
    const { usuario, dni, nombre, obraSocial, plan } = await this.#resolverPayloadPaciente(payload);
    let paciente;

    try {
      paciente = await this.pacienteRepository.save({
        usuario,
        dni,
        nombre,
        obraSocial: obraSocial?._id ?? null,
        plan: plan?._id ?? null,
      });
    } catch (error) {
      this.#manejarErrorPersistencia(error);
    }

    const pacientePersistido = await this.pacienteRepository.obtenerPorId(paciente._id);
    return this.#serializar(pacientePersistido);
  }

  async obtenerPacientePorId(id) {
    let paciente = await this.pacienteRepository.obtenerPorId(id);
    if (!paciente) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }
    paciente = await this.#asegurarCoberturaPaciente(paciente);
    return this.#serializar(paciente);
  }

  async buscarPacientes(filtros = {}) {
    const pacientesPersistidos = await this.pacienteRepository.obtenerTodos();
    const pacientesConCobertura = await Promise.all(
      pacientesPersistidos.map((p) => this.#asegurarCoberturaPaciente(p)),
    );
    const pacientes = pacientesConCobertura.map((p) => this.#serializar(p));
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

  async actualizarPaciente(id, payload) {
    const existente = await this.pacienteRepository.obtenerPorId(id);
    if (!existente) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    const usuario = this.#obtenerValor(payload, "usuario", existente.usuario);
    const dni = this.#normalizarDni(this.#obtenerValor(payload, "dni", existente.dni));
    const nombre = this.#obtenerValor(payload, "nombre", existente.nombre);
    const { obraSocialId, planId } = await this.#resolverCoberturaActualizacion(payload, existente);
    const obraSocial = await this.#resolverObraSocial(obraSocialId);
    const plan = await this.#resolverPlan(planId, String(obraSocial._id));

    let actualizado;

    try {
      actualizado = await this.pacienteRepository.actualizar(id, {
        usuario,
        dni,
        nombre,
        obraSocial: obraSocial._id,
        plan: plan._id,
      });
    } catch (error) {
      this.#manejarErrorPersistencia(error);
    }

    return this.#serializar(actualizado);
  }

  async eliminarPaciente(id) {
    const existente = await this.pacienteRepository.obtenerPorId(id);
    if (!existente) {
      throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
    }

    await this.pacienteRepository.eliminar(id);
    return { message: "Paciente eliminado correctamente" };
  }

  #obtenerValor(payload, key, valorActual) {
    if (payload && Object.hasOwn(payload, key)) {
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
    const obraSocial = paciente.obraSocial
      ? {
          id: String(paciente.obraSocial._id),
          nombre: paciente.obraSocial.nombre,
        }
      : null;

    const plan = paciente.plan
      ? {
          id: String(paciente.plan._id),
          nombre: paciente.plan.nombre,
          obraSocialId: paciente.plan.obraSocial
            ? String(paciente.plan.obraSocial?._id ?? paciente.plan.obraSocial)
            : null,
        }
      : null;

    return {
      id: String(paciente._id),
      usuario: paciente.usuario,
      dni: paciente.dni,
      nombre: paciente.nombre,
      obraSocial,
      plan,
    };
  }

  async #resolverPayloadPaciente(payload) {
    const { usuario, dni, nombre, obraSocialId, planId } = payload ?? {};

    if (!usuario || dni === undefined || dni === null || dni === "" || !nombre) {
      throw new BadRequestError("usuario, dni y nombre son obligatorios");
    }

    const tieneObraSocial = Boolean(obraSocialId);
    const tienePlan = Boolean(planId);

    if (tieneObraSocial !== tienePlan) {
      throw new BadRequestError("Debe indicar obra social y plan juntos");
    }

    let obraSocial = null;
    let plan = null;

    if (tieneObraSocial && tienePlan) {
      obraSocial = await this.#resolverObraSocial(obraSocialId);
      plan = await this.#resolverPlan(planId, String(obraSocial._id));
    } else {
      ({ obraSocial, plan } = await this.#obtenerCoberturaDefault());
    }

    return {
      usuario,
      dni: this.#normalizarDni(dni),
      nombre,
      obraSocial,
      plan,
    };
  }

  async #resolverCoberturaActualizacion(payload, existente) {
    const obraSocialIdActual = existente.obraSocial?._id ? String(existente.obraSocial._id) : "";
    const planIdActual = existente.plan?._id ? String(existente.plan._id) : "";

    let obraSocialId = obraSocialIdActual;
    let planId = planIdActual;

    if (payload && Object.hasOwn(payload, "obraSocialId")) {
      obraSocialId = payload.obraSocialId ?? "";
    }

    if (payload && Object.hasOwn(payload, "planId")) {
      planId = payload.planId ?? "";
    }

    const tieneObraSocial = Boolean(obraSocialId);
    const tienePlan = Boolean(planId);

    if (!tieneObraSocial && !tienePlan) {
      return this.#resolverCoberturaDefaultIds();
    }

    if (tieneObraSocial !== tienePlan) {
      throw new BadRequestError("Debe indicar obra social y plan juntos");
    }

    return { obraSocialId, planId };
  }

  async #resolverCoberturaDefaultIds() {
    const { obraSocial, plan } = await this.#obtenerCoberturaDefault();
    return {
      obraSocialId: String(obraSocial._id),
      planId: String(plan._id),
    };
  }

  async #asegurarCoberturaPaciente(paciente) {
    if (paciente.obraSocial && paciente.plan) {
      return paciente;
    }

    const { obraSocial, plan } = await this.#obtenerCoberturaDefault();
    return await this.pacienteRepository.actualizar(paciente._id, {
      obraSocial: obraSocial._id,
      plan: plan._id,
    });
  }

  #normalizarDni(dni) {
    const valor = String(dni ?? "").trim();

    if (!/^\d+$/.test(valor)) {
      throw new BadRequestError(Errores.PACIENTE.DNI_INVALIDO);
    }

    return valor;
  }

  async #resolverObraSocial(obraSocialId) {
    return await this.obraSocialService.obtenerEntidadPorId(obraSocialId);
  }

  async #resolverPlan(planId, obraSocialId) {
    const plan = await this.planService.obtenerEntidadPorId(planId);

    const planObraSocialId = String(
      plan.obraSocialId ?? plan.obraSocial?._id ?? plan.obraSocial ?? "",
    ).trim();

    if (planObraSocialId !== String(obraSocialId).trim()) {
      throw new BadRequestError("El plan no pertenece a la obra social indicada");
    }

    return plan;
  }

  #manejarErrorPersistencia(error) {
    if (error?.code === 11000) {
      throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
    }

    throw error;
  }
}

export { PacienteService };
export default new PacienteService();
