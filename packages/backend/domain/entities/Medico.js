import Especialidad from './Especialidad.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import DisponibilidadHoraria from './DisponibilidadHoraria.js';
import {Errores} from "../enums/Messages.js";

export default class Medico {
    constructor(usuario, matricula, nombre) {
        this.id = "";   // Generar valor unico
        this.usuario = usuario;
        this.matricula = matricula;
        this.nombre = nombre;
        this.especialidades = [];
        this.practicas = [];
        this.sedes = [];
        this.disponibilidades = [];
    }

    agregarEspecialidad(especialidad) {
        if (!(especialidad instanceof Especialidad)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.especialidades.includes(especialidad)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.especialidades.push(especialidad);
    }

    agregarPractica(practica) {
        if (!(practica instanceof Practica)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.practicas.includes(practica)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.practicas.push(practica);
    }

    agregarSede(sede) {
        if (!(sede instanceof Sede)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.sedes.includes(sede)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.sedes.push(sede);
    }

    definirDisponibilidad(disponibilidad) {
        if (!(disponibilidad instanceof DisponibilidadHoraria)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.disponibilidades.includes(disponibilidad)){
            throw new Error(Errores.ELEMENTO.ENCONTRADO);
        }
        this.disponibilidades.push(disponibilidad);
    }
}