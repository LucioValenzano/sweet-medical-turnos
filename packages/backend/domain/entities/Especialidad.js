export default class Especialidad {
    constructor(nombre, duracionTurnoEnMins, costoConsulta){
        this.id = ""; // supongo que se genera un valor unico
        this.nombre = nombre;
        this.duracionTurnoEnMins = duracionTurnoEnMins;
        this.costoConsulta = costoConsulta;
    }
}