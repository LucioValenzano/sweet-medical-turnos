import medicoService from "./medico.service.js";
import DisponibilidadHoraria from "../domain/entities/DisponibilidadHoraria.js";
import { Errores } from "../domain/enums/Messages.js";

class DisponibilidadService {
  obtenerDisponibilidades(medicoId) {
    const medico = medicoService.obtenerMedicoPorId(medicoId);
    if(!(medico.disponibilidades.size() > 0)) {
      throw new Error(Errores.MEDICO.NO_DISPONIBILIDADES);
    }
    return medico.disponibilidades;
  }

  agregarDisponibilidad(medicoId, nuevaDisponibilidad) {
    const medico = medicoService.obtenerMedicoPorId(medicoId);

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

    //no cambia solo una disponibilidad, sino que borra la lista vieja y le pone una nueva
    //(por mas que haya modificado solo una DisponibilidadHoraria, me trae como quedo toda la lista)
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
}

export default new DisponibilidadService();
