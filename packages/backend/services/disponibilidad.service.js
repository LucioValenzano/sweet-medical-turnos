import medicoService from "./medico.service.js";
import DisponibilidadHoraria from "../domain/entities/DisponibilidadHoraria.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, UnprocessableEntityError } from "../errors/AppError.js";

class DisponibilidadService {

  obtenerDisponibilidades(medicoId) {
    const medico = medicoService.obtenerMedicoPorId(medicoId);
    return medico.disponibilidades;
  }

  agregarDisponibilidad(medicoId, nuevaDisponibilidad) {
    const medico = medicoService.obtenerMedicoPorId(medicoId);

    this.#validarDatosDisponibilidad(nuevaDisponibilidad);

    const disponibilidad = new DisponibilidadHoraria(
      nuevaDisponibilidad.diaSemana,
      nuevaDisponibilidad.horaDesde,
      nuevaDisponibilidad.horaHasta,
    );

    medico.definirDisponibilidad(disponibilidad);

    return medico.disponibilidades;
  }

  reemplazarDisponibilidades(medicoId, disponibilidades = []) {
    const medico = medicoService.obtenerMedicoPorId(medicoId);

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
      );

      medico.definirDisponibilidad(disponibilidad);
    }

    return medico.disponibilidades;
  }

  #validarDatosDisponibilidad(nuevaDisponibilidad) {
    if (!nuevaDisponibilidad.diaSemana || !nuevaDisponibilidad.horaDesde || !nuevaDisponibilidad.horaHasta) {
      throw new BadRequestError(Errores.DISPONIBILIDAD.CAMPO_REQUERIDO);
    }
    if (nuevaDisponibilidad.horaDesde >= nuevaDisponibilidad.horaHasta) {
      throw new UnprocessableEntityError(Errores.DISPONIBILIDAD.HORARIO_INVALIDO);
    }
  }
}

export default new DisponibilidadService();
