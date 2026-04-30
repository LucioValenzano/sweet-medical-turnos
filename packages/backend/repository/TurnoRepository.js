import { EstadoTurno } from "../domain/enums/EstadoTurno.js"
// import {
//     BadRequestError,
//     NotFoundError,
//     UnprocessableEntityError
// } from "../errors/AppError.js"

export class TurnoRepository {
    constructor() {
        this.turno = {}
        this.nextId = 1
        this.cargarTurnosDePrueba()
    }

    obtenerTodos() {
        return Object.values(this.turno).filter((turno) => turno.estado == EstadoTurno.DISPONIBLE)
    }

    obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
        let turnos = this.obtenerTodos()

        if (filtros.costoMin !== undefined) {
            turnos = turnos.filter((turno) => turno.costo >= filtros.costoMin)
        }
        if (filtros.costoMax !== undefined) {
            turnos = turnos.filter((turno) => turno.costo <= filtros.costoMax)
        }
        if (filtros.especialidad !== undefined) {
            const especialidadNormalizada = filtros.especialidad.trim().toLowerCase()
            turnos = turnos.filter((turno) =>
                turno.especialidad?.nombre?.trim().toLowerCase() === especialidadNormalizada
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
        if (filtros.medico !== undefined) {
            const medicoNormalizado = filtros.medico.trim().toLowerCase()
            turnos = turnos.filter((turno) =>
                turno.medico?.nombre?.trim().toLowerCase() === medicoNormalizado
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

    cargarTurnosDePrueba() {
        const turnosDePrueba = [
            this.crearTurnoDePrueba({
                medico: "Ana Garcia",
                fechaHora: "2026-05-02T09:00:00",
                sede: "Centro",
                practica: "Consulta clinica",
                especialidad: "Clinica medica",
                costo: 18000
            }),
            this.crearTurnoDePrueba({
                medico: "Ana Garcia",
                fechaHora: "2026-05-02T09:30:00",
                sede: "Centro",
                practica: "Consulta clinica",
                especialidad: "Clinica medica",
                costo: 18000
            }),
            this.crearTurnoDePrueba({
                medico: "Bruno Lopez",
                fechaHora: "2026-05-03T11:00:00",
                sede: "Caballito",
                practica: "Electrocardiograma",
                especialidad: "Cardiologia",
                costo: 24500
            }),
            this.crearTurnoDePrueba({
                medico: "Carla Diaz",
                fechaHora: "2026-05-04T14:00:00",
                sede: "Palermo",
                practica: "Consulta pediatrica",
                especialidad: "Pediatria",
                costo: 21000
            }),
            this.crearTurnoDePrueba({
                medico: "Diego Martinez",
                fechaHora: "2026-05-05T16:30:00",
                sede: "Centro",
                practica: "Control dermatologico",
                especialidad: "Dermatologia",
                costo: 23000
            }),
            this.crearTurnoDePrueba({
                medico: "Elena Ruiz",
                fechaHora: "2026-05-06T10:00:00",
                sede: "Belgrano",
                practica: "Ecografia",
                especialidad: "Diagnostico por imagen",
                costo: 32000,
                estado: EstadoTurno.RESERVADO
            })
        ]

        turnosDePrueba.forEach((turno) => {
            this.turno[turno.id] = turno
        })
    }

    crearTurnoDePrueba({ medico, fechaHora, sede, practica, especialidad, costo, estado = EstadoTurno.DISPONIBLE }) {
        const id = this.nextId++

        return {
            id,
            medico: { nombre: medico },
            paciente: null,
            fechaHora,
            sede: { nombre: sede },
            practica: { nombre: practica },
            especialidad: { nombre: especialidad },
            estado,
            historialEstados: [],
            costo
        }
    }

}
