import crypto from 'crypto';

const usuarioSistema = new Usuario("system@sweetmedical.com");

class Notification {
    constructor(destinatario, mensaje) {
        this.id = crypto.randomUUID(); 
        this.destinatario = destinatario;
        this.remitente = usuarioSistema;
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