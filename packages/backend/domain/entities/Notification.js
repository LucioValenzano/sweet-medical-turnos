import crypto from 'crypto';

class Notification {
    constructor(destinatario, mensaje) {
        this.id = crypto.randomUUID(); 
        this.destinatario = destinatario;
        this.mensaje = mensaje;
        this.fechaHoraCreacion = new Date();
        this.fechaHoraLeida = null;
        this.leida = false;
    }

    marcarComoLeida() {
        this.leida = true;
        this.fechaHoraLeida = new Date();
    }

}

export default Notification;