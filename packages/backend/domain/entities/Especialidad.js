import { BadRequestError } from "../../errors/AppError.js";
import { Errores } from "../enums/Messages.js";

export default class Especialidad {
    constructor(nombre, duracionTurnoEnMins, costoConsulta) {
        if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("nombre"));
        }
        if (!duracionTurnoEnMins || !Number.isInteger(duracionTurnoEnMins) || duracionTurnoEnMins <= 0) {
            throw new BadRequestError(Errores.TIPO.FORMATO_INVALIDO);
        }
        if (costoConsulta === undefined || typeof costoConsulta !== "number" || costoConsulta < 0) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        } 
        this.id = "";
        this.nombre = nombre.trim();
        this.duracionTurnoEnMins = duracionTurnoEnMins;
        this.costoConsulta = costoConsulta;
  }
}