import EstadoTurno  from "../domain/enums/EstadoTurno.js"
export class TurnoRepository {
    constructor() {
        this.turno = {}
        this.nextId = 1
    }

    obtenerTodos() {
        return Object.values(this.turno).filter((turno) => turno.estado == EstadoTurno.DISPONIBLE)
    }

    obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
        let turnos = this.obtenerTodos()
        
        if (filtros.medicoId !== undefined) {
            turnos = turnos.filter(
                (turno) => String(turno.medico?.id) === String(filtros.medicoId)
            )
        }

        if (filtros.especialidad !== undefined) {
            const especialidadNormalizada = filtros.especialidad.trim().toLowerCase()
            turnos = turnos.filter((turno) =>
                String(turno.especialidad?.nombre)?.trim().toLowerCase() === String(especialidadNormalizada)
            )
        }
        if (filtros.practica !== undefined) {
            const practicaNormalizada = filtros.practica.trim().toLowerCase()
            turnos = turnos.filter((turno) =>
                turno.practica?.nombre?.trim().toLowerCase() === practicaNormalizada
            )
        }
        if (filtros.sede !== undefined) {
            const sedeNormalizada = filtros.sede.trim().toLowerCase()
            turnos = turnos.filter((turno) =>
                turno.sede?.nombre?.trim().toLowerCase() === sedeNormalizada
            )
        }
        if (filtros.fechaHoraDesde !== undefined) {
            const fechaHoraDesde = new Date(filtros.fechaHoraDesde)
            turnos = turnos.filter((turno) => new Date(turno.fechaHora) >= fechaHoraDesde)
        }
        if (filtros.fechaHoraHasta !== undefined) {
            const fechaHoraHasta = new Date(filtros.fechaHoraHasta)
            turnos = turnos.filter((turno) => new Date(turno.fechaHora) <= fechaHoraHasta)
        }

        const inicio = (numeroPagina - 1) * limitePorPagina
        const fin = inicio + limitePorPagina

        return {
            turnos: turnos.slice(inicio, fin),
            totalTurnos: turnos.length
        }
    }
}
