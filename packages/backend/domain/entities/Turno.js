import EstadoTurno from "../enums/EstadoTurno.js";
import FactoryNotification from "../services/FactoryNotification.js";

export class Turno {

    constructor(medico, paciente, fechaHora, sede, practica, especialidad, costo) {
        this.id = ""; // Generar valor unico
        this.medico = medico;
        this.paciente = paciente;
        this.fechaHora = fechaHora;
        this.sede = sede;
        this.practica = practica;
        this.especialidad = especialidad;
        this.estado = EstadoTurno.DISPONIBLE;
        this.historialEstados = [];
        this.costo = costo;
    }

    validarEstado(nuevoEstado) {
        if(nuevoEstado === this.estado) {
            throw new Error("El turno ya se encuentra en el estado " + nuevoEstado);
        }
        if (nuevoEstado === EstadoTurno.RESERVADO && this.estado !== EstadoTurno.DISPONIBLE) {
            throw new Error("Solo se puede reservar un turno que esté disponible");
        }
        if (nuevoEstado === EstadoTurno.CANCELADO && ![EstadoTurno.RESERVADO, EstadoTurno.ACEPTADO].includes(this.estado)) {
            throw new Error("Solo se puede cancelar un turno que esté reservado o aceptado");
        }
    }

    actualizarEstado(nuevoEstado, quien, motivo) {
        this.validarEstado(nuevoEstado);
        this.estado = nuevoEstado;
        this.historialEstados.push(new CambioEstadoTurno(nuevoEstado, this, quien, motivo));
        const notification = FactoryNotification.crearSegunEstadoTurno(this);
        if (notification) {
            console.log(`Notificación creada para ${notification.destinatario} con el siguiente mensaje: ${notification.mensaje}`);
        }
    }

}