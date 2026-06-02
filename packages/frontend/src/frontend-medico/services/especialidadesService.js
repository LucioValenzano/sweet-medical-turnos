import { apiRequest } from "./api";
import { authService } from "./authService";

const MEDICO_ID = authService.getMedicoId();

export const especialidadesService = {
    obtener: async () => {
        const especialidades = await apiRequest(
        `/medicos/${MEDICO_ID}/especialidades`
        );

        return especialidades.map((especialidad) => ({
        id: especialidad._id,
        especialidad: especialidad.nombre,
        duracion: especialidad.duracionTurnoEnMins,
        costo: especialidad.costoConsulta,
        }));
    },

    crear: async (data) => {
        await apiRequest(`/medicos/${MEDICO_ID}/especialidades`, {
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
        await apiRequest(`/medicos/${MEDICO_ID}/especialidades/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            duracionTurnoEnMins: Number(data.duracion),
            costoConsulta: Number(data.costo),
        }),
        });

        return await especialidadesService.obtener();
    },

    eliminar: async (id) => {
        await apiRequest(`/medicos/${MEDICO_ID}/especialidades/${id}`, {
        method: "DELETE",
        });

        return await especialidadesService.obtener();
    },
};