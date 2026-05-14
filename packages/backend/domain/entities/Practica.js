import { BadRequestError } from "../../errors/AppError.js";
import { Errores } from "../enums/Messages.js";

export default class Practica {
    constructor(codigo, nombre, duracionTurnoEnMins, costo) {
        if (!codigo || typeof codigo !== "string" || codigo.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("codigo"));
        }
        if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("nombre"));
        }
        if (!duracionTurnoEnMins || !Number.isInteger(duracionTurnoEnMins) || duracionTurnoEnMins <= 0) {
            throw new BadRequestError(Errores.TIPO.FORMATO_INVALIDO);
        }
        if (costo === undefined || typeof costo !== "number" || costo < 0) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        } 
        this.id = "";
        this.codigo = codigo.trim();
        this.nombre = nombre.trim();
        this.duracionTurnoEnMins = duracionTurnoEnMins;
        this.costo = costo;
  }
}