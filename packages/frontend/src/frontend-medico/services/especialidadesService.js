import { apiRequest } from "./api";
import { authService } from "./authService";

export const especialidadesService = {
    obtener: async () => {
        const medicoId = authService.requireMedicoId();
        const especialidades = await apiRequest(
        `/medicos/${medicoId}/especialidades`
        );

        return especialidades.map((especialidad) => ({
        id: especialidad._id,
        especialidad: especialidad.nombre,
        duracion: especialidad.duracionTurnoEnMins,
        costo: especialidad.costoConsulta,
        }));
    },

    crear: async (data) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(`/medicos/${medicoId}/especialidades`, {
        method: "POST",
        body: JSON.stringify({
            nombre: data.especialidad,
            duracionTurnoEnMins: Number(data.duracion),
            costoConsulta: Number(data.costo),
        }),
        });

        return await especialidadesService.obtener();
    },

    actualizar: async (id, data) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(`/medicos/${medicoId}/especialidades/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            duracionTurnoEnMins: Number(data.duracion),
            costoConsulta: Number(data.costo),
        }),
        });

        return await especialidadesService.obtener();
    },

    eliminar: async (id) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(`/medicos/${medicoId}/especialidades/${id}`, {
        method: "DELETE",
        });

        return await especialidadesService.obtener();
    },
};