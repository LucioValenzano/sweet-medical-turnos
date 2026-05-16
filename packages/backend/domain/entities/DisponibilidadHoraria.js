// se tiene en cuenta que el medico cargue una franja horaria por dia, no que se separe en modulos 
// ej: lunes de 8 a 12, no lunes de 8 a 9, lunes de 9 a 10, etc.
// tambien se plantea que el medico pueda cargar franjas horarias en distintas sedes, por ejemplo lunes de 8 a 12 en sede A, 
// y lunes de 14 a 18 en sede B

export default class DisponibilidadHoraria {
    constructor(diaSemana, horaDesde, horaHasta, sede) {
        this.diaSemana = diaSemana;
        this.horaDesde = horaDesde;
        this.horaHasta = horaHasta;
        this.sede = sede;
    }   
}
