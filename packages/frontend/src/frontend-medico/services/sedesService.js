    import { apiRequest } from "./api";
    import { authService } from "./authService";

    function mapearDesdeBack(sede) {
    return {
        id: sede._id,
        nombre: sede.nombre,
        direccion: sede.direccion,
    };
    }

    function mapearHaciaBack(sede) {
    return {
        nombre: sede.nombre,
        direccion: sede.direccion,
    };
    }

    async function obtenerMedico(medicoId) {
    return await apiRequest(`/medicos/${medicoId}`);
    }

    async function guardarSedes(sedes) {
    const medicoId = authService.requireMedicoId();
    const medico = await obtenerMedico(medicoId);

    await apiRequest(`/medicos/${medicoId}`, {
        method: "PUT",
        body: JSON.stringify({
        usuario: medico.usuario,
        matricula: medico.matricula,
        nombre: medico.nombre,
        especialidades: medico.especialidades,
        practicas: medico.practicas,
        sedes: sedes.map(mapearHaciaBack),
        }),
    });

    return await sedesService.obtener();
    }

    export const sedesService = {
    obtener: async () => {
        const medicoId = authService.requireMedicoId();
        const medico = await obtenerMedico(medicoId);

        return medico.sedes.map(mapearDesdeBack);
    },

    crear: async (data) => {
        const sedesActuales = await sedesService.obtener();

        const nuevasSedes = [
        ...sedesActuales,
        {
            nombre: data.nombre,
            direccion: data.direccion,
        },
        ];

        return await guardarSedes(nuevasSedes);
    },

    actualizar: async (id, data, items) => {
        const sedesActualizadas = items.map((sede) => {
        if (sede.id !== id) return sede;

        return {
            ...sede,
            nombre: data.nombre,
            direccion: data.direccion,
        };
        });

        return await guardarSedes(sedesActualizadas);
    },

    eliminar: async (id, items) => {
        const sedesActualizadas = items.filter((sede) => sede.id !== id);

        return await guardarSedes(sedesActualizadas);
    },
    };
