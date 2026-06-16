import { apiRequest } from "./api";
import { authService } from "./authService";

export const practicasService = {
    obtener: async () => {
        const medicoId = authService.requireMedicoId();
        const practicas = await apiRequest(
        `/medicos/${medicoId}/practicas`
        );

        return practicas.map((practica) => ({
        id: practica._id,
        codigo: practica.codigo,
        nombre: practica.nombre,
        duracion: practica.duracionTurnoEnMins,
        costo: practica.costo,
        }));
    },

    crear: async (data) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(`/medicos/${medicoId}/practicas`, {
        method: "POST",
        body: JSON.stringify({
            codigo: data.codigo,
            nombre: data.nombre,
            duracionTurnoEnMins: Number(data.duracion),
            costo: Number(data.costo),
        }),
        });

        return await practicasService.obtener();
    },

    actualizar: async (id, data) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(
        `/medicos/${medicoId}/practicas/${id}`,
        {
            method: "PUT",
            body: JSON.stringify({
            duracionTurnoEnMins: Number(data.duracion),
            costo: Number(data.costo),
            }),
        }
        );

        return await practicasService.obtener();
    },

    eliminar: async (id) => {
        const medicoId = authService.requireMedicoId();
        await apiRequest(
        `/medicos/${medicoId}/practicas/${id}`,
        {
            method: "DELETE",
        }
        );

        return await practicasService.obtener();
    },
};
