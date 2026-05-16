import { Errores } from "../enums/Messages.js";
import { Plan } from "./Plan.js";

class ObraSocial {
    constructor(nombre){
        this.id = ""; // supongo que se genera un valor unico
        this.nombre = nombre;
        this.planes = [];
    }

    agregarPlan(plan) {
        if (!(plan instanceof Plan)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if (this.planes.some((planExistente) => planExistente.id === plan.id)) {
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }

        this.planes.push(plan);
    }
}

export default ObraSocial;
