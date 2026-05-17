export class TurnoDisponibleDTO {
    constructor(turnoConCobertura) {
        this.id = String(turnoConCobertura._id ?? turnoConCobertura.id ?? "");  
        this.profesional = turnoConCobertura.medico?.nombre
        this.especialidad = turnoConCobertura.especialidad?.nombre ?? null
        this.practica = turnoConCobertura.practica?.nombre ?? null
        this.fechaHora = turnoConCobertura.fechaHora
        this.sede = turnoConCobertura.sede?.nombre
        this.estado = turnoConCobertura.estado
        this.cobertura = turnoConCobertura.cobertura
        this.costoPaciente = turnoConCobertura.montoPaciente
    }
}