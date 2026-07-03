export class Usuario {
    constructor(nombreUsuario, passwordHash, roles = []) {
        this.id = "";
        this.nombreUsuario = nombreUsuario;
        this.passwordHash = passwordHash;
        this.roles = roles;
        this.pacienteId = null;
        this.medicoId = null;
    }
}