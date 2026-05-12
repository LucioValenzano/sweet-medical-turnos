import Especialidad from './Especialidad.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import DisponibilidadHoraria from './DisponibilidadHoraria.js';
import {Errores} from "../enums/Messages.js";
import { BadRequestError, ConflictError } from '../../errors/AppError.js';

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
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.especialidades.includes(especialidad)){
            throw new ConflictError(Errores.ESPECIALIDAD.ENCONTRADO);
        }
        this.especialidades.push(especialidad);
    }

    agregarPractica(practica) {
        if (!(practica instanceof Practica)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.practicas.includes(practica)){
            throw new ConflictError(Errores.PRACTICA.ENCONTRADO);
        }
        this.practicas.push(practica);
    }

    agregarSede(sede) {
        if (!(sede instanceof Sede)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.sedes.includes(sede)){
            throw new ConflictError(Errores.SEDE.ENCONTRADO);
        }
        this.sedes.push(sede);
    }

    definirDisponibilidad(disponibilidad) {
        if (!(disponibilidad instanceof DisponibilidadHoraria)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }
        if(this.disponibilidades.includes(disponibilidad)){
            throw new ConflictError(Errores.DISPONIBILIDAD.ENCONTRADO);
        }
        this.disponibilidades.push(disponibilidad);
    }
}