import { apiRequest } from "./api";
import { authService } from "./authService";

function formatearFecha(fechaHora) {
    return new Date(fechaHora).toLocaleDateString("es-AR");
}

function formatearHora(fechaHora) {
    return new Date(fechaHora).toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function mapearTurno(turno) {
    return {
        id: turno.id,
        fecha: formatearFecha(turno.fechaHora),
        hora: formatearHora(turno.fechaHora),
        profesional: turno.profesional,
        servicio: turno.especialidad || turno.practica || "-",
        sede: turno.sede,
        estado: turno.estado,
        costoPaciente: turno.costoPaciente ?? "-",
    };
}

export const turnosService = {
    obtenerDisponibles: async ({
        numeroPagina = 1,
        limitePorPagina = 10,
        filtros = {},
    } = {}) => {
        const medicoId = authService.getMedicoId();
        const { obraSocialId, planId } = authService.getPacienteContext();

        const params = new URLSearchParams({
        obraSocialId,
        planId,
        medicoId,
        numeroPagina,
        limitePorPagina,
        ordenarPor: filtros.ordenarPor || "fecha",
        direccion: filtros.direccion || "asc",
        });

        if (filtros.estado) {
        params.append("estado", filtros.estado);
        }

        if (filtros.sede) {
        params.append("sede", filtros.sede);
        }

        const response = await apiRequest(
        `/turnos/disponibles?${params.toString()}`
        );

        return {
        turnos: response.data.map(mapearTurno),
        paginacion: response.paginacion,
        };
    },
};