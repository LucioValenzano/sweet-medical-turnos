    import { randomUUID } from "node:crypto";
    import medicoService from "./medico.service.js";
    import { Turno } from "../domain/entities/Turno.js";
    import Sede from "../domain/entities/Sede.js";
    import EstadoTurno from "../domain/enums/EstadoTurno.js";
import { Errores } from "../domain/enums/Messages.js";

    class TurnoService {
    constructor() {
        this.turnos = new Map();
    }

    listarTurnos(filtros = {}) {
        let turnosMostrar = Array.from(this.turnos.values());

        if (filtros.medicoId) {
        turnosMostrar = turnosMostrar.filter(
            (turno) => turno.medico.id === filtros.medicoId,
        );
        }

        if (filtros.estado) {
        turnosMostrar = turnosMostrar.filter(
            (turno) => turno.estado === filtros.estado,
        );
        }

        return turnosMostrar.map((turno) => this.#serializar(turno));
    }

    generarTurnosDisponiblesAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
            this.generarTurnosDisponibles(medicoId, cantidadDias);
        }, 0);

        return {
            message: "La generación de turnos fue iniciada correctamente",
            medicoId,
            cantidadDias,
        };
    }

    regenerarTurnosPorCambioDisponibilidadAsync(medicoId, cantidadDias = 30) {
        setTimeout(() => {
        this.regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias);
        }, 0);

        return {
            message:
                "La regeneración de turnos por cambio de disponibilidad fue iniciada correctamente",
            medicoId,
            cantidadDias,
        };
    }

    generarTurnosDisponibles(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerMedicoPorId(medicoId);

        return this.#generarTurnosParaMedico(medico, cantidadDias);
    }

    regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias = 30) {
        const medico = medicoService.obtenerMedicoPorId(medicoId);

        this.#eliminarTurnosFuturosDisponiblesDelMedico(medicoId);

        return this.#generarTurnosParaMedico(medico, cantidadDias);
    }

    #generarTurnosParaMedico(medico, cantidadDias) {
        const fechas = this.#generarFechasDesdeHoy(cantidadDias);
        const turnosGenerados = [];

        for (const fecha of fechas) {
            const turnosDelDia = this.#generarTurnosParaFecha(medico, fecha);

            turnosGenerados.push(...turnosDelDia);
        }

        return turnosGenerados;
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

    #generarTurnosParaFecha(medico, fecha) {
        const diaSemana = fecha.getDay();

        const disponibilidadesDelDia = medico.disponibilidades.filter(
            (disponibilidad) => disponibilidad.diaSemana === diaSemana,
        ); 

        if (disponibilidadesDelDia.length === 0) {
            return [];
        }

        // Se considera que el medico cargo disponibilidades para cada dia de la semana
        // y si se repite el dia es porque tiene un horario distinto.
        // (si no tiene para ese dia no se generan turnos).

        const turnosGenerados = [];

        for (const disponibilidad of disponibilidadesDelDia) {
            const turnosDeDisponibilidad = this.#generarTurnosParaDisponibilidad(
                medico,
                fecha,
                disponibilidad
            );

            turnosGenerados.push(...turnosDeDisponibilidad);
        }

        return turnosGenerados;
    }

    #generarTurnosParaDisponibilidad(medico, fecha, disponibilidad) {
        const modulos = this.#generarModulosDeFecha(fecha, disponibilidad, 30); 
        // Se asume que la duración del turno es de 30 minutos, pero esto podría ser dinámico si se agrega esa información a la disponibilidad.
        const turnosGenerados = [];

        for (const fechaHora of modulos) {
            const turno = this.#crearTurnoDisponible(medico, fechaHora);

            this.turnos.set(turno.id, turno);
            turnosGenerados.push(this.#serializar(turno));
        }

        return turnosGenerados;
    }

    #crearTurnoDisponible(medico, fechaHora) {
        const turno = new Turno(
            medico,
            null,
            fechaHora,
            medico.sedes[0] ?? new Sede("Sede no definida", "Sin dirección"),
            medico.practicas[0] ?? null,
            medico.especialidades[0] ?? null,
            0,
        );

        // El ID se genera al final para asegurar que el turno tenga toda la información necesaria

        return turno;
    }

    #eliminarTurnosFuturosDisponiblesDelMedico(medicoId) {
        const ahora = new Date();

        for (const [id, turno] of this.turnos.entries()) {
        const esDelMedico = turno.medico.id === medicoId;
        const esFuturo = new Date(turno.fechaHora) > ahora;
        const estaDisponible = turno.estado === EstadoTurno.DISPONIBLE;

        if (esDelMedico && esFuturo && estaDisponible) {
            this.turnos.delete(id);
        }
        }
    }

    #generarModulosDeFecha(fechaBase, disponibilidad, duracionMinutos) {
        const inicio = this.#crearFechaConHora(fechaBase, disponibilidad.horaDesde);
        const fin = this.#crearFechaConHora(fechaBase, disponibilidad.horaHasta);

        return this.#generarModulosEntre(inicio, fin, duracionMinutos);
    }

    #crearFechaConHora(fechaBase, horaString) {
        const { hora, minuto } = this.#parsearHora(horaString);

        const fecha = new Date(fechaBase);
        fecha.setHours(hora, minuto, 0, 0);

        return fecha;
    }

    #generarModulosEntre(inicio, fin, duracionMinutos) {
        const modulos = [];
        let actual = new Date(inicio);

        while (actual < fin) {
            modulos.push(new Date(actual));
            actual.setMinutes(actual.getMinutes() + duracionMinutos);
        }

        return modulos;
    }

    #parsearHora(horaString) {
        if (!horaString || typeof horaString !== "string") {
            throw new Error(Errores.TIPO.FORMATO_INVALIDO);
        }

        const [hora, minuto] = horaString.split(":").map(Number);

        if (
            isNaN(hora) ||
            isNaN(minuto) ||
            hora < 0 ||
            hora > 23 ||
            minuto < 0 ||
            minuto > 59
        ) {
            throw new Error(Errores.TIPO.HORARIO_INVALIDO);
        }

        return { hora, minuto };
    }

    #serializar(turno) {
        return {
            id: turno.id,
            medico: {
                id: turno.medico?.id,
                nombre: turno.medico?.nombre,
                matricula: turno.medico?.matricula,
            },
            paciente: turno.paciente,
            fechaHora: turno.fechaHora,
            sede: turno.sede,
            practica: turno.practica,
            especialidad: turno.especialidad,
            estado: turno.estado,
            costo: turno.costo,
        };
    }
}

export default new TurnoService();