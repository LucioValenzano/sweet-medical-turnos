export class TurnoDisponibleDTO {
    constructor(turnoConCobertura) {
        this.id = String(turnoConCobertura._id ?? turnoConCobertura.id ?? "");
        this.profesional = turnoConCobertura.medico?.nombre
        this.medico = turnoConCobertura.medico ?? null
        this.especialidad = turnoConCobertura.especialidad?.nombre ?? null
        this.practica = turnoConCobertura.practica?.nombre ?? null
        this.fechaHora = turnoConCobertura.fechaHora
        this.sede = turnoConCobertura.sede ?? null
        this.estado = turnoConCobertura.estado
        this.cobertura = turnoConCobertura.cobertura
        this.costo = turnoConCobertura.costo ?? null
        this.montoPaciente = turnoConCobertura.montoPaciente ?? null
        this.costoPaciente = turnoConCobertura.montoPaciente
    }
}
