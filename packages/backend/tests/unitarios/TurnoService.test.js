import { describe, expect, test, jest, beforeEach } from "@jest/globals"
import { TurnoService } from "../../services/turno.service.js"

describe("TurnoService - Unitarios", () => {
    let turnoRepository
    let service

    beforeEach(() => {
        turnoRepository = {
            obtenerPaginados: jest.fn()
        }

        service = new TurnoService({ turnoRepository })

        service.planService = {
            obtenerPorId: jest.fn().mockReturnValue(null)
        }
    })

    test("debe lanzar error si numeroPagina es inválido", async () => {
        await expect(
            service.buscarDisponibles({ numeroPagina: 0, limitePorPagina: 10, filtros: {} })
        ).rejects.toThrow()
    })

    test("debe lanzar error si limitePorPagina es inválido", async () => {
        await expect(
            service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 0, filtros: {} })
        ).rejects.toThrow()
    })

    test("debe lanzar error si filtros no es un objeto", async () => {
        await expect(
            service.buscarDisponibles({ numeroPagina: 1, limitePorPagina: 10, filtros: null })
        ).rejects.toThrow()
    })

    test("debe retornar estructura correcta", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [
                {
                    profesional: "Ana",
                    practica: "Consulta",
                    especialidad: "Clinica",
                    costo: 1000
                }
            ],
            totalTurnos: 1
        })

        const resultado = await service.buscarDisponibles({
            numeroPagina: 1,
            limitePorPagina: 10,
            filtros: { planId: 1 }
        })

        expect(resultado.turnos).toHaveLength(1)
        expect(resultado.numeroPagina).toBe(1)
        expect(resultado.limitePorPagina).toBe(10)
        expect(resultado.totalPaginas).toBe(1)
        expect(resultado.totalTurnos).toBe(1)
    })

    test("debe calcular totalPaginas correctamente", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [],
            totalTurnos: 25
        })

        const resultado = await service.buscarDisponibles({
            numeroPagina: 1,
            limitePorPagina: 10,
            filtros: { planId: 1 }
        })

        expect(resultado.totalPaginas).toBe(3)
    })

    test("debe llamar al repository con los parámetros correctos", async () => {
        turnoRepository.obtenerPaginados.mockResolvedValue({
            turnos: [],
            totalTurnos: 0
        })

        await service.buscarDisponibles({
            numeroPagina: 2,
            limitePorPagina: 5,
            filtros: { planId: 1 }
        })

        expect(turnoRepository.obtenerPaginados).toHaveBeenCalledWith(
            2,
            5,
            expect.objectContaining({ planId: 1 })
        )
    })
})