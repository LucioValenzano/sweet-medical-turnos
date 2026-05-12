// se tiene en cuenta que el medico cargue una franja horaria por dia, no que se separe en modulos 
// ej: lunes de 8 a 12, no lunes de 8 a 9, lunes de 9 a 10, etc.

export default class DisponibilidadHoraria {
    constructor(diaSemana, horaDesde, horaHasta) {
        this.diaSemana = diaSemana;
        this.horaDesde = horaDesde;
        this.horaHasta = horaHasta;
    }   
}
