import medicoService from "./medico.service.js";
import { turnoService } from "./turno.service.js";
import DisponibilidadHoraria from "../domain/entities/DisponibilidadHoraria.js";
import { Errores } from "../domain/enums/Messages.js";
import { DiaSemana } from "../domain/enums/DiaSemana.js";
import { BadRequestError, UnprocessableEntityError } from "../errors/AppError.js";

export class DisponibilidadService {

  constructor({ medicoService, turnoService }) {
    this.medicoService = medicoService;
    this.turnoService = turnoService;
  }

  async obtenerDisponibilidades(medicoId) {
    const medico = await this.medicoService.obtenerEntidadMedicoPorId(medicoId);
    return medico.disponibilidades;
  }

  #normalizarSede(sede) {
    if (!sede) return "";

    if (typeof sede === "string") {
      return sede;
    }

    return sede.nombre;
  }

  async agregarDisponibilidad(medicoId, nuevaDisponibilidad) {
    const medico = await this.medicoService.obtenerEntidadMedicoPorId(medicoId);

    this.#validarDatosDisponibilidad(nuevaDisponibilidad);
    this.validarSolapamientoDisponibilidades(medico, nuevaDisponibilidad);

    const sede = this.#normalizarSede(nuevaDisponibilidad.sede);

    const disponibilidad = new DisponibilidadHoraria(
      DiaSemana[nuevaDisponibilidad.diaSemana],
      nuevaDisponibilidad.horaDesde,
      nuevaDisponibilidad.horaHasta,
      sede
    );

    medico.definirDisponibilidad(disponibilidad);

    await this.medicoService.guardarDisponibilidades(
      medicoId,
      medico.disponibilidades,
    );

    this.turnoService.generarTurnosDisponiblesAsync(medicoId);

    return medico.disponibilidades;
  }

  async reemplazarDisponibilidades(medicoId, disponibilidades = []) {
    const medico = await this.medicoService.obtenerEntidadMedicoPorId(medicoId);

    for(const data of disponibilidades) { //valido cada una de las disponibilidades que me trajeron en el payload
      this.#validarDatosDisponibilidad(data);
    }
    //no cambia solo una disponibilidad, sino que borra la lista vieja y le pone una nueva
    medico.disponibilidades = []; 

    for (const data of disponibilidades) {
      const disponibilidad = new DisponibilidadHoraria(
        data.diaSemana,
        data.horaDesde,
        data.horaHasta,
        this.#normalizarSede(data.sede)
      );

      this.validarSolapamientoDisponibilidades(medico, disponibilidad);
      medico.definirDisponibilidad(disponibilidad);
    }

    await this.medicoService.guardarDisponibilidades(
      medicoId,
      medico.disponibilidades,
    );

    this.turnoService.regenerarTurnosPorCambioDisponibilidadAsync(medicoId);

    return medico.disponibilidades;
  }

  #validarDatosDisponibilidad(nuevaDisponibilidad) {

    if (!nuevaDisponibilidad.diaSemana || !nuevaDisponibilidad.horaDesde || !nuevaDisponibilidad.horaHasta || !nuevaDisponibilidad.sede) {
      throw new BadRequestError(Errores.DISPONIBILIDAD.CAMPO_REQUERIDO);
    }

    if (!Object.values(DiaSemana).includes(nuevaDisponibilidad.diaSemana)) {
      throw new BadRequestError(Errores.DISPONIBILIDAD.DIA_INVALIDO);
    }

    if (nuevaDisponibilidad.horaDesde >= nuevaDisponibilidad.horaHasta) {
      throw new UnprocessableEntityError(Errores.TIPO.HORARIO_INVALIDO);
    }
  }

  validarSolapamientoDisponibilidades(medico, nuevaDisponibilidad) {
    for (const disponibilidad of medico.disponibilidades ?? []) {
      if (disponibilidad.diaSemana === nuevaDisponibilidad.diaSemana) {
        if ((nuevaDisponibilidad.horaDesde < disponibilidad.horaHasta && nuevaDisponibilidad.horaHasta > disponibilidad.horaDesde))
          {
          throw new UnprocessableEntityError(Errores.DISPONIBILIDAD.SOLAPAMIENTO);
        }
      }
    }
  }
} export default new DisponibilidadService({ medicoService, turnoService }); 