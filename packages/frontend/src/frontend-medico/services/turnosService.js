import { apiRequest } from "./api";
import { authService } from "./authService";

function separarFechaHora(fechaHora) {
    const [fecha, horaCompleta] = fechaHora.split(", ");
    const hora = horaCompleta?.slice(0, 5) || "-";

    return { fecha, hora };
}

function mapearTurno(turno) {
    const { fecha, hora } = separarFechaHora(turno.fechaHora);

    return {
        id: turno.id,
        fecha,
        hora,
        profesional: turno.medico?.nombre || "-",
        paciente: turno.paciente?.nombre || "-",
        servicio: turno.especialidad?.nombre || turno.practica?.nombre || "-",
        sede: turno.sede?.nombre || "-",
        estado: turno.estado,
        costoPaciente: turno.costo ?? "-",
    };
}

export const turnosService = {
    obtener: async ({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) => {
        const medicoId = authService.requireMedicoId();

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const params = new URLSearchParams({
        medicoId,
        numeroPagina,
        limitePorPagina,
        direccion: filtros.direccion || "asc",
        fechaHoraDesde: hoy.toISOString(),
        });

        if (filtros.estado) params.append("estado", filtros.estado);
        if (filtros.sede) params.append("sede", filtros.sede);

        const response = await apiRequest(`/turnos?${params.toString()}`);

        return {
        turnos: response.data.map(mapearTurno),
        paginacion: response.paginacion,
        };
    },

    cancelar: async (turnoId, motivo) => {
        const medicoId = authService.requireMedicoId();

        return await apiRequest(`/turnos/${turnoId}/cancelar`, {
        method: "PATCH",
        body: JSON.stringify({
            medicoId,
            motivo,
        }),
        });
    },

    confirmar: async (turnoId) => {
        const medicoId = authService.requireMedicoId();

        return await apiRequest(`/turnos/${turnoId}/confirmar`, {
        method: "PATCH",
        body: JSON.stringify({
            medicoId,
        }),
        });
    },

    realizar: async (turnoId) => {
        const medicoId = authService.requireMedicoId();

        return await apiRequest(`/turnos/${turnoId}/realizar`, {
        method: "PATCH",
        body: JSON.stringify({
            medicoId,
        }),
        });
    },
};
