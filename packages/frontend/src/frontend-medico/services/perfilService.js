import { apiRequest } from "./api";
import { authService } from "./authService";

export const perfilService = {
    obtener: async () => {
        const medicoId = authService.requireMedicoId();
        const medico = await apiRequest(`/medicos/${medicoId}`);

        return {
        nombre: medico.nombre,
        matricula: medico.matricula,
        usuario: medico.usuario,
        };
    },

    actualizar: async (data) => {
        const medicoId = authService.requireMedicoId();

        const medicoActual = await apiRequest(`/medicos/${medicoId}`);

        const medicoActualizado = await apiRequest(`/medicos/${medicoId}`, {
        method: "PUT",
        body: JSON.stringify({
            ...medicoActual,
            nombre: data.nombre,
            matricula: data.matricula,
            usuario: data.usuario,
        }),
        });

        return {
        nombre: medicoActualizado.nombre,
        matricula: medicoActualizado.matricula,
        usuario: medicoActualizado.usuario,
        };
    },
};