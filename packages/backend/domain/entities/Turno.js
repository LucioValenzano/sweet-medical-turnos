import EstadoTurno from "../enums/EstadoTurno.js";
import FactoryNotification from "../services/FactoryNotification.js";
import { CambioEstadoTurno } from "./CambioEstadoTurno.js";
import { Errores } from "../enums/Messages.js";
import { BadRequestError, ConflictError} from "../../errors/AppError.js";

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
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }

        if (this.historialEstados.includes(cambioEstadoTurno)) {
            throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
        }

        this.historialEstados.push(cambioEstadoTurno);
    }

    validarEstado(nuevoEstado) {
        if (nuevoEstado === this.estado) {
            throw new ConflictError(Errores.TURNO.MISMO_ESTADO);
        }

        if (this.estado === EstadoTurno.REALIZADO){
            throw new ConflictError(Errores.TURNO.NO_MODIFICABLE);
        }

        if (
            nuevoEstado === EstadoTurno.RESERVADO &&
            this.estado !== EstadoTurno.DISPONIBLE
        ) {
            throw new ConflictError(Errores.TURNO.NO_DISPONIBLE);
        }

        if (
            nuevoEstado === EstadoTurno.CANCELADO &&
            ![EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.DISPONIBLE].includes(this.estado)
        ) {
            throw new BadRequestError(Errores.TURNO.NO_CANCELABLE);
        }
    }

    actualizarEstado(nuevoEstado, quien, motivo) {
        this.validarEstado(nuevoEstado);
        this.estado = nuevoEstado;

        this.agregarCambioEstadoTurno(
            new CambioEstadoTurno(nuevoEstado, this, quien, motivo),
        );

        const notification = FactoryNotification.crearSegunEstadoTurno(this);
        if (notification) {
            console.log(
                `Notificación creada para ${notification.destinatario} con el siguiente mensaje: ${notification.mensaje}`,
            );
        }
        return notification;
    }
}
