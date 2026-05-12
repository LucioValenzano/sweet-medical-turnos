import request from "supertest"
import { describe, expect, jest, test, beforeEach } from "@jest/globals"
import { buildTestApp } from "./utils/buildApp.js"

describe("Turnos API - Integración", () => {
    let app
    let turnoRepository
    
    beforeEach(() => {
        turnoRepository = {
            obtenerPaginados: jest.fn()
        }
    
        app = buildTestApp(turnoRepository)
    })
  
    describe("GET /v1/turnos/disponibles", () => {
    
        test("debe retornar 400 si faltan parámetros obligatorios", async () => {
            const response = await request(app).get("/v1/turnos/disponibles")
        
            expect(response.status).toBe(400)
            expect(response.body.status).toBe("fail")
        })
    
        test("debe retornar 400 si obraSocialId es inválido", async () => {
            const response = await request(app).get("/v1/turnos/disponibles?obraSocialId=abc&planId=1")
        
            expect(response.status).toBe(400)
            expect(turnoRepository.obtenerPaginados).not.toHaveBeenCalled()
        })
    
        test("debe retornar 400 si costoMin > costoMax", async () => {
            const response = await request(app).get("/v1/turnos/disponibles?obraSocialId=1&planId=1&costoMin=100&costoMax=50")
        
            expect(response.status).toBe(400)
        })
    
        test("debe retornar 200 con turnos disponibles", async () => {
            turnoRepository.obtenerPaginados.mockResolvedValue({
                turnos: [
                    {
                        profesional: "Ana Garcia",
                        especialidad: "Clinica medica",
                        practica: "Consulta",
                        fechaHora: "2026-01-01T10:00:00",
                        sede: "Centro",
                        estado: "DISPONIBLE",
                        costo: 1000
                    }
                ],
                totalTurnos: 1
            })
      
            const response = await request(app).get("/v1/turnos/disponibles?obraSocialId=1&planId=1")
      
            expect(response.status).toBe(200)
            expect(response.body.status).toBe("success")
            expect(response.body.data).toHaveLength(1)
        })
    
        test("debe pasar filtros al repository", async () => {
            turnoRepository.obtenerPaginados.mockResolvedValue({
                turnos: [],
                totalTurnos: 0
            })
      
            const response = await request(app).get("/v1/turnos/disponibles?obraSocialId=1&planId=1&costoMin=100")
            
            expect(response.status).toBe(200)
            
            expect(turnoRepository.obtenerPaginados).toHaveBeenCalledWith(
                1,
                10,
                expect.objectContaining({
                    costoMin: 100
                })
            )
        })
    })
  
    describe("Rutas inexistentes", () => {
        test("debe retornar 404 si la ruta no existe", async () => {
            const response = await request(app).get("/ruta-inexistente")
            
            expect(response.status).toBe(404)
            expect(response.body.status).toBe("fail")
        })
    })
})