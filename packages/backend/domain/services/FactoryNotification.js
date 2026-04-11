import Notificacion from "../entities/Notificacion.js";
import EstadoTurno from "../enums/EstadoTurno.js";

class FactoryNotification {
    // No me gustaba hacerlo con un switch asi que hice un objeto con los handlers(me lo sugirio la IA), es mas facil de mantener y agregar nuevos estados
    static handlers = {
        [EstadoTurno.RESERVADO]: (turno) =>
            new Notificacion(
                turno.medico,
                "Nuevo turno reservado por ${turno.paciente.nombre}"
            ),

        [EstadoTurno.ACEPTADO]: (turno) =>
            new Notificacion(
                turno.paciente,
                "Tu turno fue aceptado"
            ),

        [EstadoTurno.CANCELADO]: (turno) =>
            new Notificacion(
                turno.paciente,
                "El turno fue cancelado"
            )
     };

    static crearSegunEstadoTurno(turno) {
        return this.handlers[turno.estado]?.(turno) ?? null;
    }
}

export default FactoryNotification;