import { describe, expect, test, jest, beforeEach } from "@jest/globals";
import { DisponibilidadService } from "../../services/disponibilidad.service.js";
import Medico from "../../domain/entities/Medico.js";
import { BadRequestError, NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";

describe("DisponibilidadService - Unitarios", () => {
  let medicoService;
  let service;
  let medico;

  beforeEach(() => {
    medico = new Medico("jperez", "MP12345", "Juan Pérez");

    medicoService = {
      obtenerEntidadMedicoPorId: jest.fn().mockReturnValue(medico),
    };

    service = new DisponibilidadService({ medicoService });
  });

  // ─── obtenerDisponibilidades ───────────────────────────────────────────────

  describe("obtenerDisponibilidades", () => {
    test("Un medico sin disponibilidades", () => {
      const resultado = service.obtenerDisponibilidades("id-123");
      expect(resultado).toEqual([]);
    });

    test("Medico inexistente", () => {
      medicoService.obtenerEntidadMedicoPorId.mockImplementation(() => {
        throw new NotFoundError("Médico no encontrado");
      });

      expect(() => service.obtenerDisponibilidades("id-inexistente")).toThrow(NotFoundError);
    });
  });

  // ─── agregarDisponibilidad ─────────────────────────────────────────────────

  describe("agregarDisponibilidad", () => {
    test("Agregar una disponibilidad correctamente", () => {
      const resultado = service.agregarDisponibilidad("id-123", {
        diaSemana: "LUNES",
        horaDesde: "09:00",
        horaHasta: "13:00",
      });

      expect(resultado).toHaveLength(1);
      expect(resultado[0].diaSemana).toBe("LUNES");
      expect(resultado[0].horaDesde).toBe("09:00");
      expect(resultado[0].horaHasta).toBe("13:00");
    });

    test("Dia de la semana es requerido", () => {
      expect(() =>
        service.agregarDisponibilidad("id-123", {
          horaDesde: "09:00",
          horaHasta: "13:00",
        })
      ).toThrow(BadRequestError);
    });

    test("Hora desde es requerida", () => {
      expect(() =>
        service.agregarDisponibilidad("id-123", {
          diaSemana: "LUNES",
          horaHasta: "13:00",
        })
      ).toThrow(BadRequestError);
    });

    test("Hora hasta es requerida", () => {
      expect(() =>
        service.agregarDisponibilidad("id-123", {
          diaSemana: "LUNES",
          horaDesde: "09:00",
        })
      ).toThrow(BadRequestError);
    });

    test("Dia de la semana inválido", () => {
      expect(() =>
        service.agregarDisponibilidad("id-123", {
          diaSemana: "MIERCLS",
          horaDesde: "09:00",
          horaHasta: "13:00",
        })
      ).toThrow(BadRequestError);
    });

    test("Inconsistencia en horarios", () => {
      expect(() =>
        service.agregarDisponibilidad("id-123", {
          diaSemana: "LUNES",
          horaDesde: "14:00",
          horaHasta: "09:00",
        })
      ).toThrow(UnprocessableEntityError);
    });

    test("Solapamiento de disponibilidades", () => {
      service.agregarDisponibilidad("id-123", {
        diaSemana: "LUNES",
        horaDesde: "09:00",
        horaHasta: "13:00",
      });

      expect(() =>
        service.agregarDisponibilidad("id-123", {
          diaSemana: "LUNES",
          horaDesde: "11:00",
          horaHasta: "15:00",
        })
      ).toThrow(UnprocessableEntityError);
    });

    test("Agregar disponibilidad a un médico que no existe", () => {
      medicoService.obtenerEntidadMedicoPorId.mockImplementation(() => {
        throw new NotFoundError("Médico no encontrado");
      });

      expect(() =>
        service.agregarDisponibilidad("id-inexistente", {
          diaSemana: "LUNES",
          horaDesde: "09:00",
          horaHasta: "13:00",
        })
      ).toThrow(NotFoundError);
    });
  });

  // ─── reemplazarDisponibilidades ────────────────────────────────────────────

  describe("reemplazarDisponibilidades", () => {
    test("Reemplazar todas las disponibilidades correctamente", () => {
      service.agregarDisponibilidad("id-123", {
        diaSemana: "LUNES",
        horaDesde: "09:00",
        horaHasta: "13:00",
      });

      const resultado = service.reemplazarDisponibilidades("id-123", [
        { diaSemana: "MARTES", horaDesde: "08:00", horaHasta: "12:00" },
        { diaSemana: "JUEVES", horaDesde: "10:00", horaHasta: "14:00" },
      ]);

      expect(resultado).toHaveLength(2);
      expect(resultado[0].diaSemana).toBe("MARTES");
      expect(resultado[1].diaSemana).toBe("JUEVES");
    });

    test("Reemplazar con lista vacía y dejar sin disponibilidades", () => {
      service.agregarDisponibilidad("id-123", {
        diaSemana: "LUNES",
        horaDesde: "09:00",
        horaHasta: "13:00",
      });

      const resultado = service.reemplazarDisponibilidades("id-123", []);
      expect(resultado).toEqual([]);
    });

    test("Reemplazar con disponibilidad inválida", () => {
      expect(() =>
        service.reemplazarDisponibilidades("id-123", [
          { diaSemana: "FUNESDAY", horaDesde: "09:00", horaHasta: "13:00" },
        ])
      ).toThrow(BadRequestError);
    });

    test("Medico inexistente", () => {
      medicoService.obtenerEntidadMedicoPorId.mockImplementation(() => {
        throw new NotFoundError("Médico no encontrado");
      });

      expect(() =>
        service.reemplazarDisponibilidades("id-inexistente", [])
      ).toThrow(NotFoundError);
    });
  });
});