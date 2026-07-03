import { apiRequest } from "./api";
import {
    DIAS_SEMANA,
    DIAS_SEMANA_TEXTO,
    DIAS_SEMANA_ORDEN,
} from "../constants/diasSemana";
import { authService } from "./authService";

function obtenerDiaSemana(diaSemana) {
    if (typeof diaSemana === "number") {
        return DIAS_SEMANA[diaSemana];
    }

    return diaSemana;
}

function obtenerNombreSede(sede) {
    if (!sede) return "";

    if (typeof sede === "string") {
        return sede;
    }

    return sede.nombre || "";
}

function ordenarDisponibilidades(disponibilidades) {
    return [...disponibilidades].sort((a, b) => {
        const ordenDiaA = DIAS_SEMANA_ORDEN[a.diaSemana] || 99;
        const ordenDiaB = DIAS_SEMANA_ORDEN[b.diaSemana] || 99;

        if (ordenDiaA !== ordenDiaB) {
        return ordenDiaA - ordenDiaB;
        }

        return a.desde.localeCompare(b.desde);
    });
}

function mapearDesdeBack(disponibilidad, index) {
    const diaSemana = obtenerDiaSemana(disponibilidad.diaSemana);
    const sedeNombre = obtenerNombreSede(disponibilidad.sede);

    return {
        id: index,
        dia: DIAS_SEMANA_TEXTO[diaSemana] || diaSemana,
        diaSemana,
        desde: disponibilidad.horaDesde,
        hasta: disponibilidad.horaHasta,
        sede: sedeNombre,
    };
}

function mapearHaciaBack(disponibilidad) {
    return {
        diaSemana: disponibilidad.diaSemana,
        horaDesde: disponibilidad.desde,
        horaHasta: disponibilidad.hasta,
        sede: obtenerNombreSede(disponibilidad.sede),
    };
}

export const disponibilidadesService = {
    obtener: async () => {
        const medicoId = authService.requireMedicoId();
        const disponibilidades = await apiRequest(
        `/medicos/${medicoId}/disponibilidades`
        );

        return ordenarDisponibilidades(
        disponibilidades.map(mapearDesdeBack)
        );
    },

    crear: async (data) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(`/medicos/${medicoId}/disponibilidades`, {
        method: "POST",
        body: JSON.stringify({
            diaSemana: data.diaSemana,
            horaDesde: data.desde,
            horaHasta: data.hasta,
            sede: data.sede,
        }),
        });

        return await disponibilidadesService.obtener();
    },

    actualizar: async (id, data, items) => {
        const medicoId = authService.requireMedicoId();
        const disponibilidadesActualizadas = items.map((item) => {
        if (item.id !== id) return item;

        return {
            ...item,
            ...data,
            dia: DIAS_SEMANA_TEXTO[data.diaSemana],
            sede: obtenerNombreSede(data.sede),
        };
        });

        await apiRequest(`/medicos/${medicoId}/disponibilidades`, {
        method: "PUT",
        body: JSON.stringify({
            disponibilidades: disponibilidadesActualizadas.map(mapearHaciaBack),
        }),
        });

        return await disponibilidadesService.obtener();
    },

    eliminar: async (id, items) => {
        const medicoId = authService.requireMedicoId();
        const disponibilidadesActualizadas = items.filter(
        (item) => item.id !== id
        );

        await apiRequest(`/medicos/${medicoId}/disponibilidades`, {
        method: "PUT",
        body: JSON.stringify({
            disponibilidades: disponibilidadesActualizadas.map(mapearHaciaBack),
        }),
        });

        return await disponibilidadesService.obtener();
    },
};
