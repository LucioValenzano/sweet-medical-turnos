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
            filtros: { planId: 1, obraSocialId: 1 }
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
            filtros: { planId: 1, obraSocialId: 1 }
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
            filtros: { planId: 1, obraSocialId: 1 }
        })

        expect(turnoRepository.obtenerPaginados).toHaveBeenCalledWith(
            2,
            5,
            expect.objectContaining({ planId: 1 })
        )
    })

    test("debe retornar NO_CUBIERTA si el plan no existe", () => {
        const turnoService = new TurnoService({
            turnoRepository: {}
        })

        turnoService.planService = {
            obtenerPorId: jest.fn().mockReturnValue(null)
        }

        const turnoMock = {
            costo: 1000,
            practica: "Consulta"
        }

        const resultado = turnoService.calcularCoberturaDelTurno(turnoMock, { planId: 1 })

        expect(resultado.tipo).toBe("NO_CUBIERTA")
        expect(resultado.montoPaciente).toBe(1000)
    })

    test("debe calcular cobertura correctamente cuando hay plan", () => {
        const turnoService = new TurnoService({
            turnoRepository: {}
        })

        turnoService.planService = {
            obtenerPorId: jest.fn().mockReturnValue({
                obtenerCobertura: jest.fn().mockReturnValue("TOTAL"),
                calcularMontoPaciente: jest.fn().mockReturnValue(0)
            })
        }

        const turnoMock = {
            costo: 1000,
            practica: "Consulta"
        }

        const resultado = turnoService.calcularCoberturaDelTurno(turnoMock, { planId: 1 })

        expect(resultado.tipo).toBe("TOTAL")
        expect(resultado.montoPaciente).toBe(0)
    })

    test("debe lanzar error si numeroPagina es inválido", () => {
        const turnoService = new TurnoService({
            turnoRepository: {}
        })

        expect(() => {
            turnoService.validarPaginacion(0, 10)
        }).toThrow()
    })

    test("debe lanzar error si costoMin es mayor que costoMax", () => {
        const turnoService = new TurnoService({
            turnoRepository: {}
        })  

        expect(() => {
            turnoService.validarFiltros({
                obraSocialId: 1,
                planId: 1,
                costoMin: 200,
                costoMax: 100
            })
        }).toThrow()
    })
})