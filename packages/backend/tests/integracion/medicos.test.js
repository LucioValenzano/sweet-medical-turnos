// packages/backend/tests/integracion/medico.test.js
import request from "supertest";
import { describe, expect, jest, test, beforeEach, afterEach } from "@jest/globals";
import { buildMedicoTestApp } from "./utils/buildApp.js";
import authService from "../../services/auth.service.js";

describe("Medicos API - Integración", () => {
    let app;
    let medicoRepository;   

    const medicoMock = {
        _id: "507f1f77bcf86cd799439020",
        usuario: "jperez",
        matricula: "MP12345",
        nombre: "Juan Pérez",
        especialidades: [],
        practicas: [],
        sedes: [],
        disponibilidades: [],
    };  

    const especialidadMock = {
        _id: "esp-123",
        nombre: "Cardiología",
        duracionTurnoEnMins: 30,
        costoConsulta: 5000,
    };  

    const practicaMock = {
        _id: "prac-123",
        codigo: "ECG",
        nombre: "Electrocardiograma",
        duracionTurnoEnMins: 20,
        costo: 3000,
    };  

    beforeEach(() => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(authService, "sincronizarNombreUsuarioPerfil").mockResolvedValue(undefined);
        jest.spyOn(authService, "eliminarUsuarioPorPerfil").mockResolvedValue(undefined);

        medicoRepository = {
            findAll: jest.fn(),
            findById: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            agregarEspecialidad: jest.fn(),
            actualizarEspecialidad: jest.fn(),
            eliminarEspecialidad: jest.fn(),
            agregarPractica: jest.fn(),
            actualizarPractica: jest.fn(),
            eliminarPractica: jest.fn(),
      };    
    app = buildMedicoTestApp(medicoRepository);
});

    afterEach(() => {
        jest.restoreAllMocks();
    });

  describe("GET /v1/medicos", () => {
    test("debe retornar 200 con lista de médicos", async () => {
      medicoRepository.findAll.mockResolvedValue([medicoMock]);

      const response = await request(app).get("/v1/medicos");

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });

    test("debe retornar 200 con lista vacía si no hay médicos", async () => {
      medicoRepository.findAll.mockResolvedValue([]);

      const response = await request(app).get("/v1/medicos");

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(0);
    });
  });

  // ── GET /v1/medicos/:medicoId ───────────────────────────────

  describe("GET /v1/medicos/:medicoId", () => {
    test("debe retornar 200 con el médico si existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      const response = await request(app).get("/v1/medicos/507f1f77bcf86cd799439020");

      expect(response.status).toBe(200);
      expect(response.body._id).toBe("507f1f77bcf86cd799439020");
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app).get("/v1/medicos/507f1f77bcf86cd799439021");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── POST /v1/medicos ────────────────────────────────────────

  describe("POST /v1/medicos", () => {
    test("debe retornar 201 con el médico creado", async () => {
      medicoRepository.save.mockResolvedValue(medicoMock);

      const response = await request(app).post("/v1/medicos").send({
        usuario: "jperez",
        matricula: "MP12345",
        nombre: "Juan Pérez",
      });

      expect(response.status).toBe(201);
      expect(response.body._id).toBe("507f1f77bcf86cd799439020");
    });

    test("debe retornar 400 si faltan campos obligatorios", async () => {
      const response = await request(app).post("/v1/medicos").send({
        usuario: "jperez",
      });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── PUT /v1/medicos/:medicoId ───────────────────────────────

  describe("PUT /v1/medicos/:medicoId", () => {
    test("debe retornar 200 con el médico actualizado", async () => {
      const medicoActualizado = { ...medicoMock, nombre: "Juan Actualizado" };
      medicoRepository.findById.mockResolvedValue(medicoMock);
      medicoRepository.update.mockResolvedValue(medicoActualizado);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439020")
        .send({ nombre: "Juan Actualizado" });

      expect(response.status).toBe(200);
      expect(response.body.nombre).toBe("Juan Actualizado");
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439021")
        .send({ nombre: "Juan Actualizado" });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── POST /v1/medicos/:medicoId/especialidades ───────────────

  describe("POST /v1/medicos/:medicoId/especialidades", () => {
    test("debe retornar 201 con la especialidad agregada", async () => {
      const medicoConEspecialidad = { ...medicoMock, especialidades: [especialidadMock] };
      medicoRepository.findById.mockResolvedValue(medicoMock);
      medicoRepository.agregarEspecialidad.mockResolvedValue(medicoConEspecialidad);

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439020/especialidades")
        .send({ nombre: "Cardiología", duracionTurnoEnMins: 30, costoConsulta: 5000 });

      expect(response.status).toBe(201);
      expect(response.body.especialidades).toHaveLength(1);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439021/especialidades")
        .send({ nombre: "Cardiología", duracionTurnoEnMins: 30, costoConsulta: 5000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 400 si la especialidad ya existe", async () => {
      medicoRepository.findById.mockResolvedValue({
        ...medicoMock,
        especialidades: [especialidadMock],
      });

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439020/especialidades")
        .send({ nombre: "Cardiología", duracionTurnoEnMins: 30, costoConsulta: 5000 });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── PUT /v1/medicos/:medicoId/especialidades/:especialidadId ─

  describe("PUT /v1/medicos/:medicoId/especialidades/:especialidadId", () => {
    test("debe retornar 200 con la especialidad actualizada", async () => {
      const especialidadActualizada = { ...especialidadMock, costoConsulta: 7000 };
      const medicoActualizado = { ...medicoMock, especialidades: [especialidadActualizada] };
      medicoRepository.findById.mockResolvedValue({ ...medicoMock, especialidades: [especialidadMock] });
      medicoRepository.actualizarEspecialidad.mockResolvedValue(medicoActualizado);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439020/especialidades/esp-123")
        .send({ costoConsulta: 7000 });

      expect(response.status).toBe(200);
      expect(response.body.especialidades[0].costoConsulta).toBe(7000);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439021/especialidades/esp-123")
        .send({ costoConsulta: 7000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 404 si la especialidad no existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439020/especialidades/esp-inexistente")
        .send({ costoConsulta: 7000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── DELETE /v1/medicos/:medicoId/especialidades/:especialidadId

  describe("DELETE /v1/medicos/:medicoId/especialidades/:especialidadId", () => {
    test("debe retornar 200 con el médico sin la especialidad", async () => {
      medicoRepository.findById.mockResolvedValue({ ...medicoMock, especialidades: [especialidadMock] });
      medicoRepository.eliminarEspecialidad.mockResolvedValue(medicoMock);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439020/especialidades/esp-123");

      expect(response.status).toBe(200);
      expect(response.body.especialidades).toHaveLength(0);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439021/especialidades/esp-123");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 404 si la especialidad no existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439020/especialidades/esp-inexistente");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── POST /v1/medicos/:medicoId/practicas ────────────────────

  describe("POST /v1/medicos/:medicoId/practicas", () => {
    test("debe retornar 201 con la práctica agregada", async () => {
      const medicoConPractica = { ...medicoMock, practicas: [practicaMock] };
      medicoRepository.findById.mockResolvedValue(medicoMock);
      medicoRepository.agregarPractica.mockResolvedValue(medicoConPractica);

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439020/practicas")
        .send({ codigo: "ECG", nombre: "Electrocardiograma", duracionTurnoEnMins: 20, costo: 3000 });

      expect(response.status).toBe(201);
      expect(response.body.practicas).toHaveLength(1);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439021/practicas")
        .send({ codigo: "ECG", nombre: "Electrocardiograma", duracionTurnoEnMins: 20, costo: 3000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 400 si la práctica ya existe", async () => {
      medicoRepository.findById.mockResolvedValue({
        ...medicoMock,
        practicas: [practicaMock],
      });

      const response = await request(app)
        .post("/v1/medicos/507f1f77bcf86cd799439020/practicas")
        .send({ codigo: "ECG", nombre: "Electrocardiograma", duracionTurnoEnMins: 20, costo: 3000 });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── PUT /v1/medicos/:medicoId/practicas/:practicaId ─────────

  describe("PUT /v1/medicos/:medicoId/practicas/:practicaId", () => {
    test("debe retornar 200 con la práctica actualizada", async () => {
      const practicaActualizada = { ...practicaMock, costo: 4000 };
      const medicoActualizado = { ...medicoMock, practicas: [practicaActualizada] };
      medicoRepository.findById.mockResolvedValue({ ...medicoMock, practicas: [practicaMock] });
      medicoRepository.actualizarPractica.mockResolvedValue(medicoActualizado);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439020/practicas/prac-123")
        .send({ costo: 4000 });

      expect(response.status).toBe(200);
      expect(response.body.practicas[0].costo).toBe(4000);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439021/practicas/prac-123")
        .send({ costo: 4000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 404 si la práctica no existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      const response = await request(app)
        .put("/v1/medicos/507f1f77bcf86cd799439020/practicas/prac-inexistente")
        .send({ costo: 4000 });

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── DELETE /v1/medicos/:medicoId/practicas/:practicaId ──────

  describe("DELETE /v1/medicos/:medicoId/practicas/:practicaId", () => {
    test("debe retornar 200 con el médico sin la práctica", async () => {
      medicoRepository.findById.mockResolvedValue({ ...medicoMock, practicas: [practicaMock] });
      medicoRepository.eliminarPractica.mockResolvedValue(medicoMock);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439020/practicas/prac-123");

      expect(response.status).toBe(200);
      expect(response.body.practicas).toHaveLength(0);
    });

    test("debe retornar 404 si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439021/practicas/prac-123");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });

    test("debe retornar 404 si la práctica no existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      const response = await request(app)
        .delete("/v1/medicos/507f1f77bcf86cd799439020/practicas/prac-inexistente");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });

  // ── Rutas inexistentes ──────────────────────────────────────

  describe("Rutas inexistentes", () => {
    test("debe retornar 404 para rutas que no existen", async () => {
      const response = await request(app).get("/ruta-inexistente");

      expect(response.status).toBe(404);
      expect(response.body.status).toBe("fail");
    });
  });
});
