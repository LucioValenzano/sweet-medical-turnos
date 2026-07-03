import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import jwt from "jsonwebtoken";
import {
  requireNotificacionPropia,
  requirePacientePropioOAdmin,
} from "../../middlewares/auth.middleware.js";
import { requireAuthUnlessPublic } from "../../middlewares/publicRoutes.middleware.js";
import { RolUsuario } from "../../domain/enums/RolUsuario.js";

const JWT_SECRET = process.env.JWT_SECRET || "sweet-medical-dev-secret";

function crearToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
}

describe("auth.middleware - ownership guards", () => {
  test("requirePacientePropioOAdmin permite al paciente dueño", () => {
    const next = jest.fn();
    const req = {
      params: { id: "paciente-1" },
      user: {
        roles: [RolUsuario.PACIENTE],
        pacienteId: "paciente-1",
      },
    };

    requirePacientePropioOAdmin(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });

  test("requirePacientePropioOAdmin rechaza paciente ajeno", () => {
    const next = jest.fn();
    const req = {
      params: { id: "paciente-2" },
      user: {
        roles: [RolUsuario.PACIENTE],
        pacienteId: "paciente-1",
      },
    };

    requirePacientePropioOAdmin(req, {}, next);

    expect(next.mock.calls[0][0]?.statusCode).toBe(403);
  });

  test("requireNotificacionPropia permite userId propio", () => {
    const next = jest.fn();
    const req = {
      params: { userId: "jperez" },
      user: { nombreUsuario: "jperez" },
    };

    requireNotificacionPropia(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });

  test("requireNotificacionPropia rechaza userId ajeno", () => {
    const next = jest.fn();
    const req = {
      params: { userId: "otro" },
      user: { nombreUsuario: "jperez" },
    };

    requireNotificacionPropia(req, {}, next);

    expect(next.mock.calls[0][0]?.statusCode).toBe(403);
  });
});

describe("publicRoutes.middleware", () => {
  test("requireAuthUnlessPublic exige token en rutas protegidas", () => {
    const req = {
      method: "GET",
      originalUrl: "/v1/pacientes/abc123",
      headers: {},
    };
    const res = {};
    const next = jest.fn();

    requireAuthUnlessPublic(req, res, next);

    expect(next.mock.calls[0][0]?.statusCode).toBe(401);
  });

  test("requireAuthUnlessPublic permite catalogo publico sin token", () => {
    const req = {
      method: "GET",
      originalUrl: "/v1/turnos/disponibles?obraSocialId=1",
      headers: {},
    };
    const res = {};
    const next = jest.fn();

    requireAuthUnlessPublic(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });

  test("requireAuthUnlessPublic acepta token valido en rutas protegidas", () => {
    const token = crearToken({
      sub: "user-1",
      nombreUsuario: "paciente.demo",
      roles: [RolUsuario.PACIENTE],
      pacienteId: "paciente-1",
      medicoId: null,
    });

    const req = {
      method: "GET",
      originalUrl: "/v1/pacientes/paciente-1",
      headers: { authorization: `Bearer ${token}` },
    };
    const res = {};
    const next = jest.fn();

    requireAuthUnlessPublic(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user.pacienteId).toBe("paciente-1");
    expect(req.user.nombreUsuario).toBe("paciente.demo");
  });
});
