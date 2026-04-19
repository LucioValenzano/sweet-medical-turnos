// se tiene en cuenta que el medico cargue una franja horaria por dia, no que se separe en modulos 
// ej: lunes de 8 a 12, no lunes de 8 a 9, lunes de 9 a 10, etc.

export default class DisponibilidadHoraria {
    constructor(diaSemana, horaDesde, horaHasta) {
        this.diaSemana = diaSemana;
        this.horaDesde = horaDesde;
        this.horaHasta = horaHasta;
    }

    generarModulos(duracionModulo){
        const modulos = [new Date]; //aca la propia disponibilidad horaria se encarga de generar los modulos, lo dejo asi porque se trabaja en las siguientes entregas
        return modulos;
    }
}
