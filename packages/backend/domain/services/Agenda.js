import { randomUUID } from "node:crypto";
import { Turno } from "../entities/Turno.js";
import EstadoTurno from "../enums/EstadoTurno.js";
import { Errores } from "../enums/Messages.js";
import { DiaSemana } from "../enums/DiaSemana.js";
import { BadRequestError, ConflictError, UnprocessableEntityError } from "../../errors/AppError.js";

class Agenda {
    constructor() {
        this.historialTurnos = [];
    }

    agregarHistorialTurnos(turno) {
        if (!(turno instanceof Turno)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }

        if (this.historialTurnos.includes(turno)) {
            throw new ConflictError(Errores.ELEMENTO.ENCONTRADO);
        }

        this.historialTurnos.push(turno);
        return turno;
    }

    generarTurnosPara(esp_o_prac, medico, cantidadDias) {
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
        throw new UnprocessableEntityError(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return {
        practica: esPractica ? esp_o_prac : null,
        especialidad: esEspecialidad ? esp_o_prac : null,
        costo: esEspecialidad ? esp_o_prac.costoConsulta : esp_o_prac.costo,
        duracion: esp_o_prac.duracionTurnoEnMins,
        };
    }

    #generarFechasDesdeHoy(cantidadDias) {
        const fechas = [];
        const hoy = new Date();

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
            const turnosDeDisponibilidad = this.#generarTurnosParaDisponibilidad(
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

    #obtenerDiaSemana(fecha) {
        const diasSemanaMap = {
            0: DiaSemana.DOMINGO,
            1: DiaSemana.LUNES,
            2: DiaSemana.MARTES,
            3: DiaSemana.MIERCOLES,
            4: DiaSemana.JUEVES,
            5: DiaSemana.VIERNES,
            6: DiaSemana.SABADO,
        };

        return diasSemanaMap[fecha.getDay()];
    }

    #obtenerDisponibilidadesPorDiaSemana(medico, fecha) {
        const diaSemana = this.#obtenerDiaSemana(fecha);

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
        const modulos = this.#generarModulosDeFecha(fecha, disponibilidad, duracion);
        const turnos = [];

        /*
            No se tiene en cuenta que los nuevos modulos sean diferentes a los ya generados,
            porque sino se podria generar un desfase entre todos los turnos existen con los nuevos
            (antes iba de 9 a 18hs y los modulos eran de 30min y ahora va de 8 a 15hs y los modulos son de 20min,
            entonces los turnos ya generados no coincidirian con los nuevos horarios).
        */

        for (const modulo of modulos) {
            if (this.#medicoTieneTurnoOcupadoEnFecha(medico, modulo)) {
                continue; // Salta al siguiente elemento del ciclo, no genera turno para este modulo.
            }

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

    #medicoTieneTurnoOcupadoEnFecha(medico, fechaHora) {
        return this.historialTurnos.some((turno) => {
            const esDelMedico = turno.medico.id === medico.id;

            const mismaFechaHora =
                new Date(turno.fechaHora).getTime() === new Date(fechaHora).getTime();

            const estaOcupado =
                turno.estado === EstadoTurno.RESERVADO ||
                turno.estado === EstadoTurno.CONFIRMADO;
            
            /* 
                Habria que validar el caso de turnos cancelados,
                porque si lo cancela el medico es una cosa,
                y si lo cancela el paciente es otra, 
                pero por ahora no se contempla eso.
            */


            return esDelMedico && mismaFechaHora && estaOcupado;
        }); // Si encuentra uno es true, sino encuentra es false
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

        if (
            Number.isNaN(hora) ||
            Number.isNaN(minuto) ||
            hora < 0 ||
            hora > 23 ||
            minuto < 0 ||
            minuto > 59
        ) {
            throw new BadRequestError(Errores.TIPO.HORARIO_INVALIDO);
        }

        const fecha = new Date(fechaBase);
        fecha.setHours(hora, minuto, 0, 0);

        return fecha;
    }

    #generarModulosEntre(inicio, fin, duracion) {
        if (inicio >= fin) {
            throw new BadRequestError(Errores.TIPO.HORARIO_INVALIDO);
        }

        const modulos = [];
        const actual = new Date(inicio);

        while (actual < fin) {
            modulos.push(new Date(actual));
            actual.setMinutes(actual.getMinutes() + duracion);
        }

        return modulos;
    }
}

export default Agenda;