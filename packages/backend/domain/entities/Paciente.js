export default class Paciente {
    constructor(usuario, dni, nombre, obraSocial, plan) {
        this.id = "";   // Generar valor unico
        this.usuario = usuario;
        this.dni = dni;
        this.nombre = nombre;
        this.obraSocial = obraSocial;
        this.plan = plan;
    }
}