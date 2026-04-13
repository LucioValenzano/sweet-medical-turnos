import Turno from "../entities/Turno.js";

class Agenda{
    
    historialTurnos =[];

    generarTurnosPara(especialidad, medico){
        if(medico.especialidades.includes(especialidad)){ 
            const turnos = [];
            medico.disponibilidades.forEach(d => 
                {   
                    const modulos = d.generarModulos(30);
                    modulos.forEach( m=> { 
                        turnos.push(
                            new Turno(medico, null, m, medico.sede, especialidad.practica, especialidad.costoConsulta)
                            //le paso null en 'paciente', y especialidad.practica ya que todavia no sabemos la relacion entre ellas
                        );
                        }
                    );
                }
            );
            return turnos;
        }
    }
    generarTurnosPara(practica, medico){
        if(medico.practicas.includes(practica)){ 
            const turnos = [];
            medico.disponibilidades.forEach(d => 
                {   
                    const modulos = d.generarModulos(30);
                    modulos.forEach( m=> { 
                        turnos.push(
                            new Turno(medico, null, m, medico.sede, practica, practica.costoConsulta)
                        );
                        }
                    );
                }
            );
            return turnos;
        }
    }
    refrescarTurnosSegunDisponibilidad(medico){
        this.historialTurnos.filter(t => t.medico === medico).forEach(t => {
            if(!medico.disponibilidades.generarModulos(30).includes(t.fechaHora) && t.estado === EstadoTurno.DISPONIBLE){
                t.actualizarEstado(EstadoTurno.NO_DISPONIBLE, t.medico, "El medico ya no esta disponible en ese horario");
            }
            if(!medico.disponibilidades.generarModulos(30).includes(t.fechaHora) && (t.estado === EstadoTurno.Reservado || t.estado === EstadoTurno.CONFIRMADO)){
                t.actualizarEstado(EstadoTurno.CANCELADO, t.medico, "El medico ya no esta disponible en ese horario, se cancela el turno");
            }
        });
    }
}