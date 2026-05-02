import { Errores } from "../enums/Messages.js";
import { CoberturaEspecialidad } from "./CoberturaEspecialidad";
import { CoberturaPractica } from "./CoberturaPractica";

export class Plan {
    constructor(nombre){
        this.id = ""; // supongo que se genera un valor unico
        this.nombre = nombre;
        this.coberturasEspecialidad = [];
        this.coberturasPractica = [];
    }

    agregarCoberturaEspecialidad(coberturaEsp){
        if(!(coberturaEsp instanceof CoberturaEspecialidad)){
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.coberturasEspecialidad.includes(coberturaEsp)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.coberturasEspecialidad.push(coberturaEsp);
    }

    agregarCoberturaPractica(coberturaPrac){
        if(!(coberturaPrac instanceof CoberturaPractica)){
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.coberturasPractica.includes(coberturaPrac)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.coberturasPractica.push(coberturaPrac);
    }

    obtenerCobertura(esp_o_prac){
        const cobertura = 
            this.coberturasEspecialidad.find((c) => c.especialidad.id === esp_o_prac.id) || 
            this.coberturasPractica.find((c) => c.practica.id === esp_o_prac.id);
      
        return cobertura ? cobertura.nivel : null;
    }

    calcularMontoPaciente(turno) {
        const cobertura = this.obtenerCobertura(turno.especialidad || turno.practica);
        
        if (cobertura === "TOTAL") {
            return 0;
        }
        if (cobertura === "PARCIAL") {
            return turno.costo * 0.5;
        }  
        return turno.costo;
    
    }
}