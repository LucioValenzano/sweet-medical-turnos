import { describe, test, expect, beforeEach, jest } from "@jest/globals"
import { NotificacionService } from "../../services/notificacion.service.js"

describe("NotificacionService - Unitarios", () => {
    let notificationRepository
    let service

    beforeEach(() => {
        notificationRepository = {
            obtenerNotificacionesSinLeer: jest.fn(),
            obtenerNotificacionesLeidas: jest.fn(),
            marcarNotificacionComoLeida: jest.fn()
        }

        service = new NotificacionService({ notificationRepository })
    })

    test("debe obtener notificaciones sin leer", async () => {
        notificationRepository.obtenerNotificacionesSinLeer.mockResolvedValue([
            {
                id: 1,
                mensaje: "Turno confirmado",
                leida: false
            },
            {
                id: 2,
                mensaje: "Recordatorio de turno",
                leida: false
            }
        ])

        const resultado = await service.obtenerNotificacionesSinLeer(1)

        expect(resultado).toHaveLength(2)
        expect(resultado.every((n) => n.leida === false)).toBe(true)

        expect(
            notificationRepository.obtenerNotificacionesSinLeer
        ).toHaveBeenCalledWith(1)
    })

    test("debe obtener notificaciones leidas", async () => {
        notificationRepository.obtenerNotificacionesLeidas.mockResolvedValue([
            {
                id: 3,
                mensaje: "Orden médica disponible",
                leida: true
            }
        ])

        const resultado = await service.obtenerNotificacionesLeidas(1)

        expect(resultado).toHaveLength(1)
        expect(resultado[0].leida).toBe(true)

        expect(
            notificationRepository.obtenerNotificacionesLeidas
        ).toHaveBeenCalledWith(1)
    })

    test("debe marcar una notificacion como leida", async () => {
        notificationRepository.marcarNotificacionComoLeida.mockResolvedValue({
            id: 1,
            mensaje: "Turno confirmado",
            leida: true,
            fechaHoraLeida: "2026-05-15T10:00:00"
        })

        const resultado = await service.marcarNotificacionComoLeida(1, 1)

        expect(resultado.leida).toBe(true)
        expect(resultado.fechaHoraLeida).toBeDefined()

        expect(
            notificationRepository.marcarNotificacionComoLeida
        ).toHaveBeenCalledWith(1, 1)
    })

    test("debe lanzar error si userId es inválido al obtener sin leer", async () => {
        await expect(
            service.obtenerNotificacionesSinLeer("abc")
        ).rejects.toThrow()
    })

    test("debe lanzar error si userId es inválido al obtener leidas", async () => {
        await expect(
            service.obtenerNotificacionesLeidas(-1)
        ).rejects.toThrow()
    })

    test("debe lanzar error si notificationId es inválido", async () => {
        await expect(
            service.marcarNotificacionComoLeida(1, "abc")
        ).rejects.toThrow()
    })

    test("debe lanzar error si userId es inválido al marcar como leida", async () => {
        await expect(
            service.marcarNotificacionComoLeida("abc", 1)
        ).rejects.toThrow()
    })

    test("debe lanzar error si la notificacion no existe", async () => {
        notificationRepository.marcarNotificacionComoLeida.mockResolvedValue(null)

        await expect(
            service.marcarNotificacionComoLeida(1, 999)
        ).rejects.toThrow()
    })

    test("normalizarId debe convertir string numérico a number", () => {
        const resultado = service.normalizarId("5", "userId")

        expect(resultado).toBe(5)
        expect(typeof resultado).toBe("number")
    })

    test("validarEnteroPositivo debe lanzar error si recibe 0", () => {
        expect(() => {
            service.validarEnteroPositivo(0, "userId")
        }).toThrow()
    })

    test("validarEnteroPositivo debe lanzar error si recibe número negativo", () => {
        expect(() => {
            service.validarEnteroPositivo(-10, "userId")
        }).toThrow()
    })

    test("validarEnteroPositivo debe lanzar error si recibe decimal", () => {
        expect(() => {
            service.validarEnteroPositivo(1.5, "userId")
        }).toThrow()
    })
})