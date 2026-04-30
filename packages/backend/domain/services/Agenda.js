import Turno from "../entities/Turno.js";
import { Errores } from "../enums/Messages.js";

class Agenda{
    
    historialTurnos =[];

    agregarHistorialTurnos(turno) {
        if (!(turno instanceof Turno)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.historialTurnos.includes(turno)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        
        this.historialTurnos.push(turno);
    }

    generarTurnosPara(esp_o_prac, medico) {
        const esEspecialidad = medico.especialidades.includes(esp_o_prac);
        const esPractica = medico.practicas.includes(esp_o_prac);

        if (!esEspecialidad && !esPractica) {
            throw new Error(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        const practica = esPractica ? esp_o_prac : null;
        const especialidad = esEspecialidad ? esp_o_prac : null;

        const costo = esEspecialidad 
            ? esp_o_prac.costoConsulta 
            : esp_o_prac.costo;

        const duracion = esp_o_prac.duracionTurnoEnMins;

        const turnos = [];

        medico.disponibilidades.forEach(disponibilidad => {
            const modulos = disponibilidad.generarModulos(duracion);

            modulos.forEach(modulo => {
                turnos.push(
                    this.agregarHistorialTurnos(
                        new Turno(
                            medico,
                            null,
                            modulo,
                            medico.sede,
                            practica,
                            especialidad,
                            costo
                        )
                    )
                );
            });
        });

        return turnos;
    }

    refrescarTurnosSegunDisponibilidad(medico){
        this.historialTurnos.filter(t => t.medico === medico).forEach(t => {
            if(!medico.disponibilidades.generarModulos(30).includes(t.fechaHora) && t.estado === EstadoTurno.DISPONIBLE){
                t.actualizarEstado(EstadoTurno.NO_DISPONIBLE, t.medico, Errores.MEDICO.NO_DISPONIBLE);
            }
            if(!medico.disponibilidades.generarModulos(30).includes(t.fechaHora) && (t.estado === EstadoTurno.RESERVADO || t.estado === EstadoTurno.CONFIRMADO)){
                t.actualizarEstado(EstadoTurno.CANCELADO, t.medico, Errores.MEDICO.NO_DISPONIBLE);
            }
        });
    }
}