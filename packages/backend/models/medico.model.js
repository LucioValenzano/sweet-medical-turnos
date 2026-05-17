import mongoose from "mongoose";

const { Schema, model } = mongoose;

const especialidadSchema = new Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
        },
        duracionTurnoEnMins: {
            type: Number,
            required: true,
            min: 1,
        },
        costoConsulta: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: true }
);

const practicaSchema = new Schema(
    {
        codigo: {
            type: String,
            required: true,
            trim: true,
        },
        nombre: {
            type: String,
            required: true,
            trim: true,
        },
        duracionTurnoEnMins: {
            type: Number,
            required: true,
            min: 1,
        },
        costo: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: true }
);

const sedeSchema = new Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
        },
        direccion: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { _id: true }
);

const disponibilidadSchema = new Schema(
    {
        diaSemana: {
            type: Number,
            required: true,
            min: 0,
            max: 6,
        },
        horaDesde: {
            type: String,
            required: true,
            trim: true,
        },
        horaHasta: {
            type: String,
            required: true,
            trim: true,
        },
        sede: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { _id: false }
);

const medicoSchema = new Schema(
    {
        usuario: {
            type: String,
            required: true,
            trim: true,
        },
        matricula: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        nombre: {
            type: String,
            required: true,
            trim: true,
        },

        especialidades: {
            type: [especialidadSchema],
            default: [],
        },

        practicas: {
            type: [practicaSchema],
            default: [],
        },

        sedes: {
            type: [sedeSchema],
            default: [],
        },

        disponibilidades: {
            type: [disponibilidadSchema],
            default: [],
        },
    },
    {
        versionKey: false,
        collection: "medicos",
    }
);

export const MedicoModel =
    mongoose.models.Medico || model("Medico", medicoSchema);

export { medicoSchema };
