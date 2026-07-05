import { describe, expect, test } from "@jest/globals";
import { PlanService } from "../../services/plan.service.js";

describe("PlanService - Unitarios", () => {
    test("reconstruye coberturas de especialidad y practica desde persistencia", async () => {
        const obraSocialId = "507f1f77bcf86cd799439011";
        const planId = "507f1f77bcf86cd799439012";
        const planRepository = {
            obtenerPorId: async () => ({
                _id: planId,
                nombre: "Plan 200",
                obraSocial: { _id: obraSocialId },
                coberturasEspecialidad: [
                    {
                        especialidad: {
                            id: "esp-1",
                            nombre: "Cardiologia",
                        },
                        nivel: "TOTAL",
                    },
                ],
                coberturasPractica: [
                    {
                        practica: {
                            id: "prac-1",
                            codigo: "ECG-01",
                            nombre: "ECG",
                        },
                        nivel: "PARCIAL",
                    },
                ],
            }),
        };
        const obraSocialServiceDependency = {
            normalizarObjectId: (id) => id,
        };
        const service = new PlanService({
            planRepository,
            obraSocialService: obraSocialServiceDependency,
        });

        const plan = await service.obtenerPorId(planId);

        expect(plan.obtenerCobertura({ id: "esp-1", nombre: "Cardiologia" })).toBe("TOTAL");
        expect(plan.obtenerCobertura({ id: "prac-1", codigo: "ECG-01", nombre: "ECG" })).toBe("PARCIAL");
    });
});
