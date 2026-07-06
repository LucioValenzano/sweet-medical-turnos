import { beforeEach, describe, expect, test } from "@jest/globals";
import { BadRequestError, NotFoundError } from "../../errors/AppError.js";
import { PacienteService } from "../../services/paciente.service.js";

describe("PacienteService - Unitarios", () => {
  let obraSocialService;
  let planService;
  let service;

  beforeEach(() => {
    obraSocialService = {
      obtenerCoberturaSinCobertura: async () => ({
        obraSocial: { _id: "obra-sin-cobertura", nombre: "SIN COBERTURA", planes: [] },
        plan: {
          _id: "plan-sin-cobertura",
          nombre: "SIN COBERTURA",
          obraSocial: { _id: "obra-sin-cobertura" },
        },
      }),
      obtenerEntidadPorId: async (id) => {
        if (Number(id) === 1) {
          return { _id: "obra-1", nombre: "OSDE", planes: [] };
        }

        throw new NotFoundError("obra social inexistente");
      },
    };

    planService = {
      obtenerEntidadPorId: async (id) => {
        if (Number(id) === 10) {
          return { _id: "plan-10", nombre: "210", obraSocial: { _id: "obra-1" } };
        }

        if (Number(id) === 20) {
          return { _id: "plan-20", nombre: "310", obraSocial: { _id: "obra-2" } };
        }

        throw new NotFoundError("plan inexistente");
      },
    };

    const pacientes = new Map();
    const pacienteRepository = {
      save: async (datos) => {
        const paciente = { _id: "paciente-1", ...datos };
        pacientes.set(paciente._id, paciente);
        return paciente;
      },
      obtenerPorId: async (id) => {
        const paciente = pacientes.get(id);
        if (!paciente) {
          return null;
        }

        return {
          _id: paciente._id,
          usuario: paciente.usuario,
          dni: paciente.dni,
          nombre: paciente.nombre,
          obraSocial: paciente.obraSocial
            ? {
                _id: paciente.obraSocial,
                nombre: paciente.obraSocial === "obra-sin-cobertura" ? "SIN COBERTURA" : "OSDE",
              }
            : null,
          plan: paciente.plan
            ? {
                _id: paciente.plan,
                nombre: paciente.plan === "plan-sin-cobertura" ? "SIN COBERTURA" : "210",
                obraSocial: {
                  _id: paciente.obraSocial === "obra-sin-cobertura" ? "obra-sin-cobertura" : "obra-1",
                },
              }
            : null,
        };
      },
      obtenerTodos: async () => [],
      actualizar: async () => null,
    };

    service = new PacienteService({ obraSocialService, planService, pacienteRepository });
  });

  test("crea paciente resolviendo obra social y plan por id", async () => {
    const paciente = await service.crearPaciente({
      usuario: "lucas123",
      dni: "40123456",
      nombre: "Lucas Perez",
      obraSocialId: 1,
      planId: 10,
    });

    expect(paciente.usuario).toBe("lucas123");
    expect(paciente.obraSocial).toEqual({ id: "obra-1", nombre: "OSDE" });
    expect(paciente.plan).toEqual({ id: "plan-10", nombre: "210", obraSocialId: "obra-1" });
  });

  test("crea paciente con SIN COBERTURA cuando no se envían obra social ni plan", async () => {
    const paciente = await service.crearPaciente({
      usuario: "lucas123",
      dni: "40123456",
      nombre: "Lucas Perez",
    });

    expect(paciente.usuario).toBe("lucas123");
    expect(paciente.obraSocial).toEqual({ id: "obra-sin-cobertura", nombre: "SIN COBERTURA" });
    expect(paciente.plan).toEqual({
      id: "plan-sin-cobertura",
      nombre: "SIN COBERTURA",
      obraSocialId: "obra-sin-cobertura",
    });
  });

  test("lanza error si faltan datos obligatorios", async () => {
    await expect(
      service.crearPaciente({
        dni: "40123456",
        nombre: "Lucas Perez",
      }),
    ).rejects.toThrow(BadRequestError);
  });

  test("lanza error si el DNI contiene letras", async () => {
    await expect(
      service.crearPaciente({
        usuario: "lucas123",
        dni: "40ABC456",
        nombre: "Lucas Perez",
        obraSocialId: 1,
        planId: 10,
      }),
    ).rejects.toThrow(BadRequestError);
  });

  test("lanza error si el plan no pertenece a la obra social", async () => {
    await expect(
      service.crearPaciente({
        usuario: "lucas123",
        dni: "40123456",
        nombre: "Lucas Perez",
        obraSocialId: 1,
        planId: 20,
      }),
    ).rejects.toThrow(BadRequestError);
  });
});
