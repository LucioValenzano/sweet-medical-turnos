export class TurnoHistorialDTO {
    constructor(turnoDoc) {
        this.id = String(turnoDoc._id);
        this.fechaHora = turnoDoc.fechaHora;
        this.estado = turnoDoc.estado;
        this.profesional = turnoDoc.medico?.nombre ?? null;
        this.matriculaMedico = turnoDoc.medico?.matricula ?? null;
        this.sede = turnoDoc.sede?.nombre ?? null;
        this.especialidad = turnoDoc.especialidad?.nombre ?? null;
        this.practica = turnoDoc.practica?.nombre ?? null;
        this.costo = turnoDoc.costo;
        this.ultimoCambio = turnoDoc.historialEstados?.at(-1) ?? null;
    }
}
