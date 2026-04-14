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

    actualizarEstado(nuevoEstado, quien, motivo) {
        this.estado = nuevoEstado;
        this.historialEstados.push(new CambioEstadoTurno(new Date(), nuevoEstado, this, quien, motivo));
        const notification = FactoryNotification.crearSegunEstadoTurno(this);
        if (notification) {
            console.log(`Notificación creada: ${notification.mensaje}`);
        }
    }

}