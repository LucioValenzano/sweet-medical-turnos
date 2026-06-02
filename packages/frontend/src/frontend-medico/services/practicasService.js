import { apiRequest } from "./api";
import { authService } from "./authService";

const MEDICO_ID = authService.getMedicoId();

export const practicasService = {
    obtener: async () => {
        const practicas = await apiRequest(
        `/medicos/${MEDICO_ID}/practicas`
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
        await apiRequest(`/medicos/${MEDICO_ID}/practicas`, {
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
        await apiRequest(
        `/medicos/${MEDICO_ID}/practicas/${id}`,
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
        await apiRequest(
        `/medicos/${MEDICO_ID}/practicas/${id}`,
        {
            method: "DELETE",
        }
        );

        return await practicasService.obtener();
    },
};