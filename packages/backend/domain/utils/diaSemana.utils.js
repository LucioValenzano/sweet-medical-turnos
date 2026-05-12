import { DiaSemana } from "../enums/DiaSemana.js";

export function obtenerDiaSemana(fecha) {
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