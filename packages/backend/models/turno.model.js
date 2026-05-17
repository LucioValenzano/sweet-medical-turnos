import mongoose from "mongoose";
import EstadoTurno from "../domain/enums/EstadoTurno.js";

const { Schema, model } = mongoose;

const usuarioBasicoSchema = new Schema(
    {
        id: String,
        usuario: String,
        nombre: String,
        matricula: String,
    },
    { _id: false }
);

const sedeSchema = new Schema(
    {
        id: String,
        nombre: String,
        direccion: String,
    },
    { _id: false }
);

const servicioSchema = new Schema(
    {
        id: String,
        codigo: String,
        nombre: String,
        duracionTurnoEnMins: Number,
        costo: Number,
        costoConsulta: Number,
    },
    { _id: false }
);

const cambioEstadoSchema = new Schema(
    {
        fechaHoraIngreso: Date,
        estado: String,
        usuario: Schema.Types.Mixed,
        motivo: String,
    },
    { _id: false }
);

const turnoSchema = new Schema(
    {
        medico: {
            type: usuarioBasicoSchema,
            required: true,
        },
        paciente: {
            type: Schema.Types.Mixed,
            default: null,
        },
        fechaHora: {
            type: Date,
            required: true,
            index: true,
        },
        sede: sedeSchema,
            practica: {
            type: servicioSchema,
            default: null,
        },
        especialidad: {
            type: servicioSchema,
            default: null,
        },
        estado: {
            type: String,
            enum: Object.values(EstadoTurno),
            default: EstadoTurno.DISPONIBLE,
            required: true,
            index: true,
        },
        historialEstados: {
            type: [cambioEstadoSchema],
            default: [],
        },
        costo: {
            type: Number,
            default: null,
        },
    },
    {
        versionKey: false,
        collection: "turnos",
        timestamps: true,
    }
);

turnoSchema.index({ "medico.id": 1, fechaHora: 1 }, { unique: true });

export const TurnoModel =
  mongoose.models.Turno || model("Turno", turnoSchema);

export { turnoSchema };