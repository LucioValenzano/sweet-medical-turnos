import medicoService from "./medico.service.js";
import Agenda from "../domain/entities/Agenda.js";
import { Errores } from "../domain/enums/Messages.js";

class TurnoService {
    constructor() {
        this.agenda = new Agenda();
    }

    listarTurnos(filtros = {}) {
        let turnos = this.agenda.historialTurnos;

        if (filtros.medicoId) {
            turnos = turnos.filter((turno) => turno.medico.id === filtros.medicoId);
        }

        if (filtros.practica) {
            turnos = turnos.filter((turno) => turno.practica === filtros.practica);
        }

        if (filtros.especialidad) {
            turnos = turnos.filter((turno) => turno.especialidad === filtros.especialidad);
        }

        return turnos.map((turno) => this.#serializar(turno));
    }

    generarTurnosDisponiblesAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
            this.generarTurnosDisponibles(medicoId, cantidadDias);
        }, 0);

        return {
            message: "La generación de turnos fue iniciada correctamente",
            medicoId,
            cantidadDias,
        };
    }

    generarTurnosDisponibles(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerMedicoPorId(medicoId);
        const servicio = this.#obtenerServicioParaGenerarTurnos(medico);

        const turnos = this.agenda.generarTurnosPara(
            servicio,
            medico,
            cantidadDias
        );

        return turnos.map((turno) => this.#serializar(turno));
    }

    regenerarTurnosPorCambioDisponibilidadAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
            this.regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias);
        }, 0);

        return {
        message:
            "La regeneración de turnos por cambio de disponibilidad fue iniciada correctamente",
        medicoId,
        cantidadDias,
        };
    }

    regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerMedicoPorId(medicoId);

        this.agenda.refrescarTurnosSegunDisponibilidad(medico);

        return this.generarTurnosDisponibles(medicoId, cantidadDias);
    }

    #obtenerServicioParaGenerarTurnos(medico) {
        /* 
            Se asume que el medico tiene al menos una practica o especialidad,
            ya que no se le permitiria cargar disponibilidades de lo contrario.
        */

        const servicio = medico.practicas[0] ?? medico.especialidades[0];

        if (!servicio) {
            throw new Error(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return servicio;
    }

    #serializar(turno) {
        return {
        id: turno.id,
        medico: {
            id: turno.medico?.id,
            nombre: turno.medico?.nombre,
            matricula: turno.medico?.matricula,
        },
        paciente: turno.paciente,
        fechaHora: turno.fechaHora,
        sede: turno.sede,
        practica: turno.practica,
        especialidad: turno.especialidad,
        estado: turno.estado,
        costo: turno.costo,
        };
    }
}

export default new TurnoService();