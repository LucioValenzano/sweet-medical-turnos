import EstadoTurno from "../enums/EstadoTurno.js";
import FactoryNotification from "../services/FactoryNotification.js";
import {Errores} from "../enums/Messages.js";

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

    agregarCambioEstadoTurno(cambioEstadoTurno) {
        if (!(cambioEstadoTurno instanceof CambioEstadoTurno)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.historialEstados.includes(cambioEstadoTurno)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        
        this.historialEstados.push(cambioEstadoTurno);
    }

    validarEstado(nuevoEstado) {
        if(nuevoEstado === this.estado) {
            throw new Error(Errores.TURNO.MISMO_ESTADO);
        }
        if (nuevoEstado === EstadoTurno.RESERVADO && this.estado !== EstadoTurno.DISPONIBLE) {
            throw new Error(Errores.TURNO.NO_DISPONIBLE);
        }
        if (nuevoEstado === EstadoTurno.CANCELADO && ![EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO].includes(this.estado)) {
            throw new Error(Errores.TURNO.NO_CANCELABLE);
        }
    }

    actualizarEstado(nuevoEstado, quien, motivo) {
        this.validarEstado(nuevoEstado);
        this.estado = nuevoEstado;
        this.agregarCambioEstadoTurno(new CambioEstadoTurno(nuevoEstado, this, quien, motivo)); // Esto deberia ser un servicio aparte, pero por ahora lo dejo aca para no complicar tanto la estructura
        const notification = FactoryNotification.crearSegunEstadoTurno(this);
        if (notification) {
            console.log(`Notificación creada para ${notification.destinatario} con el siguiente mensaje: ${notification.mensaje}`);
        }
    }

}