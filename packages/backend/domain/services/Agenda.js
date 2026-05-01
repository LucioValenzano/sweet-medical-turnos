import { randomUUID } from "node:crypto";
import { Turno } from "../entities/Turno.js";
import EstadoTurno from "../enums/EstadoTurno.js";
import { Errores } from "../enums/Messages.js";

class Agenda {
    constructor() {
        this.historialTurnos = [];
    }

    agregarHistorialTurnos(turno) {
        if (!(turno instanceof Turno)) {
            throw new Error(Errores.TIPO.OBJETO_INVALIDO);
        }

        this.historialTurnos.push(turno);
        return turno;
    }

    generarTurnosPara(esp_o_prac, medico, cantidadDias = 30) {
        const { practica, especialidad, costo, duracion } =
            this.#resolverServicio(esp_o_prac, medico);

        const fechas = this.#generarFechasDesdeHoy(cantidadDias);
        const turnos = [];

        for (const fecha of fechas) {
            const turnosDelDia = this.#generarTurnosParaFecha(
                medico,
                fecha,
                practica,
                especialidad,
                costo,
                duracion
            );

            turnos.push(...turnosDelDia);
        }

        return turnos;
    }

    refrescarTurnosSegunDisponibilidad(medico) {
        const ahora = new Date();

        this.historialTurnos = this.historialTurnos.filter((turno) => {
            const esDelMedico = turno.medico.id === medico.id;
            const esFuturo = new Date(turno.fechaHora) > ahora;
            const estaDisponible = turno.estado === EstadoTurno.DISPONIBLE;

            return !(esDelMedico && esFuturo && estaDisponible); // Si es True se queda, si es False se elimina.
        });
    }

    #resolverServicio(esp_o_prac, medico) {
        const esEspecialidad = medico.especialidades.includes(esp_o_prac);
        const esPractica = medico.practicas.includes(esp_o_prac);

        if (!esEspecialidad && !esPractica) {
            throw new Error(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return {
            practica: esPractica ? esp_o_prac : null,
            especialidad: esEspecialidad ? esp_o_prac : null,
            costo: esEspecialidad ? esp_o_prac.costoConsulta : esp_o_prac.costo,
            duracion: esp_o_prac.duracionTurnoEnMins,
        };
    }

    #generarFechasDesdeHoy(cantidadDias) {
        const hoy = new Date();
        const fechas = [];

        for (let i = 0; i < cantidadDias; i++) {
            const fecha = new Date(hoy);
            fecha.setDate(hoy.getDate() + i);
            fechas.push(fecha);
        }

        return fechas;
    }

    #generarTurnosParaFecha(medico, fecha, practica, especialidad, costo, duracion) {
        const disponibilidades = this.#obtenerDisponibilidadesPorDiaSemana(
            medico,
            fecha
        );

        const turnos = [];

        for (const disponibilidad of disponibilidades) {
            const turnosDeDisponibilidad =
            this.#generarTurnosParaDisponibilidad(
                medico,
                fecha,
                disponibilidad,
                practica,
                especialidad,
                costo,
                duracion
            );

            turnos.push(...turnosDeDisponibilidad);
        }

        return turnos;
    }

    #obtenerDisponibilidadesPorDiaSemana(medico, fecha) {
        const diaSemana = fecha.getDay();

        const disponibilidades = medico.disponibilidades.filter(
            (d) => d.diaSemana === diaSemana
        );

        if (disponibilidades.length === 0) return [];

        /* 
            Se considera que el medico cargo disponibilidades para cada dia de la semana
            y si se repite el dia es porque tiene un horario distinto.
            (si no tiene para ese dia no se generan turnos).
        */

        return disponibilidades;
    }

    #generarTurnosParaDisponibilidad(
        medico,
        fecha,
        disponibilidad,
        practica,
        especialidad,
        costo,
        duracion
    ) {
        const modulos = this.#generarModulosDeFecha(
            fecha,
            disponibilidad,
            duracion
        );

        const turnos = [];

        for (const modulo of modulos) {
            const turno = this.#crearTurno(
                medico,
                modulo,
                practica,
                especialidad,
                costo
            );

            turnos.push(this.agregarHistorialTurnos(turno));
        }

        return turnos;
    }

    #generarModulosDeFecha(fechaBase, disponibilidad, duracion) {
        const inicio = this.#crearFechaConHora(fechaBase, disponibilidad.horaDesde);
        const fin = this.#crearFechaConHora(fechaBase, disponibilidad.horaHasta);

        return this.#generarModulosEntre(inicio, fin, duracion);
    }

    #crearTurno(medico, fechaHora, practica, especialidad, costo) {
        const turno = new Turno(
            medico,
            null,
            fechaHora,
            medico.sedes[0],
            practica,
            especialidad,
            costo
        );

        // Todavia no genero ID único para el turno, porque no hay nada definido.

        return turno;
    }

    #crearFechaConHora(fechaBase, horaString) {
        const [hora, minuto] = horaString.split(":").map(Number);

        const fecha = new Date(fechaBase);
        fecha.setHours(hora, minuto, 0, 0);

        return fecha;
    }

    #generarModulosEntre(inicio, fin, duracion) {
        const modulos = [];
        let actual = new Date(inicio);

        while (actual < fin) {
            modulos.push(new Date(actual));
            actual.setMinutes(actual.getMinutes() + duracion);
        }

        return modulos;
    }
}

export default Agenda;