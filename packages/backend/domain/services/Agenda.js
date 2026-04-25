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

    generarTurnosPara(especialidad, medico){
        if(!medico.especialidades.includes(especialidad)){ 
            throw new Error(Errores.AGENDA.MEDICO_SIN_ESPECIALIDAD);
        }
        const turnos = [];
            medico.disponibilidades.forEach(d => 
                {   
                    const modulos = d.generarModulos(30);
                    modulos.forEach( m=> { 
                        turnos.push(
                            this.agregarHistorialTurnos(new Turno(medico, null, m, medico.sede, especialidad.practica, especialidad.costoConsulta))
                            //le paso null en 'paciente', y especialidad.practica ya que todavia no sabemos la relacion entre ellas
                        );
                        }
                    );
                }
            );
            return turnos;
    }
    generarTurnosPara(practica, medico){
        if(!medico.practicas.includes(practica)){ 
            throw new Error(Errores.AGENDA.MEDICO_SIN_PRACTICA);
        }
        const turnos = [];
            medico.disponibilidades.forEach(d => 
                {   
                    const modulos = d.generarModulos(30);
                    modulos.forEach( m=> { 
                        turnos.push(
                            this.agregarHistorialTurnos(new Turno(medico, null, m, medico.sede, practica, practica.costoConsulta))
                        );
                        }
                    );
                }
            );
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