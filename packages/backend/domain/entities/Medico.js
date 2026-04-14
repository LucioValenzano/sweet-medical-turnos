class Medico {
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
        this.especialidades.push(especialidad);
    }

    agregarPractica(practica) {
        this.practicas.push(practica);
    }

    agregarSede(sede) {
        this.sedes.push(sede);
    }

    definirDisponibilidad(disponibilidad) {
        this.disponibilidades.push(disponibilidad);
    }
}