import { describe, expect, test, jest } from "@jest/globals";
import { TurnoRepository } from "../../repository/turno.repository.js";
import EstadoTurno from "../../domain/enums/EstadoTurno.js";
import Medico from "../../domain/entities/Medico.js";
import { Turno } from "../../domain/entities/Turno.js";

describe("TurnoRepository", () => {
    test("guardarMuchos mapea sede string al subdocumento esperado por Mongoose", async () => {
        const medico = new Medico({ id: "user-1", nombreUsuario: "dr" }, "MN1", "Dr. Test");
        medico.id = "507f1f77bcf86cd799439011";

        const turno = new Turno(medico, new Date("2026-06-01T10:00:00"), "Clinica Centro");

        let documentoInsertado;

        const model = {
            insertMany: jest.fn(async (documentos) => {
                documentoInsertado = documentos[0];
                return documentos;
            }),
        };

        const repository = new TurnoRepository({ model });
        await repository.guardarMuchos([turno]);

        expect(documentoInsertado.sede).toEqual({ nombre: "Clinica Centro" });
        expect(documentoInsertado.estado).toBe(EstadoTurno.DISPONIBLE);
    });
});
