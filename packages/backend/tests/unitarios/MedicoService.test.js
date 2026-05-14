import { describe, expect, test, jest, beforeEach } from "@jest/globals";
import { MedicoService } from "../../services/medico.service.js";
import { BadRequestError, NotFoundError } from "../../errors/AppError.js";
import { Errores } from "../../domain/enums/Messages.js";

// mocks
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

const medicoMock = {
    _id: "medico-123",
    usuario: "jperez",
    matricula: "MP12345",
    nombre: "Juan Pérez",
    especialidades: [],
    practicas: [],
    sedes: [],
    disponibilidades: [],
};

const medicoConEspecialidad = {...medicoMock,especialidades: [especialidadMock],};

const medicoConPractica = {...medicoMock,practicas: [practicaMock],};

describe("MedicoService - Unitarios", () => {
    let medicoRepository;
    let service;    

    beforeEach(() => {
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
      service = new MedicoService({ medicoRepository });
    });

// crear medico

describe("crearMedico", () => {
    test("debe crear un médico correctamente", async () => {
        medicoRepository.save.mockResolvedValue(medicoMock);
        const resultado = await service.crearMedico({
            usuario: "jperez",
            matricula: "MP12345",
            nombre: "Juan Pérez",
        });
        expect(medicoRepository.save).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(medicoMock);
    });

    test("debe lanzar error si falta nombre", async () => {
        await expect(service.crearMedico({ usuario: "jperez", matricula: "MP12345" })
        ).rejects.toThrow(BadRequestError);
    });

    test("debe lanzar error si falta usuario", async () => {
        await expect(service.crearMedico({ matricula: "MP12345", nombre: "Juan Pérez" })
        ).rejects.toThrow(BadRequestError);
    });

    test("debe lanzar error si falta matricula", async () => {
        await expect(service.crearMedico({ usuario: "jperez", nombre: "Juan Pérez" })
        ).rejects.toThrow(BadRequestError);
    });
});

// obtener medico por id

describe("obtenerMedicoPorId", () => {
    test("debe retornar el médico si existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);
      const resultado = await service.obtenerMedicoPorId("medico-123");
      expect(resultado).toEqual(medicoMock);
    });

    test("debe lanzar NotFoundError si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);
      await expect(service.obtenerMedicoPorId("id-inexistente")
      ).rejects.toThrow(NotFoundError);
    });
});

// actualizar medico

describe("actualizarMedico", () => {
    test("debe actualizar los datos del médico correctamente", async () => {
        const medicoActualizado = { ...medicoMock, nombre: "Juan Actualizado" };
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.update.mockResolvedValue(medicoActualizado); 
        const resultado = await service.actualizarMedico("medico-123", {
          nombre: "Juan Actualizado",
        });   
        expect(medicoRepository.update).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(medicoActualizado);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);    
        await expect(service.actualizarMedico("id-inexistente", { nombre: "Cualquiera" })
        ).rejects.toThrow(NotFoundError);
    });

    test("debe mantener valores actuales si no se envían en el payload", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.update.mockResolvedValue(medicoMock);    
        await service.actualizarMedico("medico-123", {}); 
        expect(medicoRepository.update).toHaveBeenCalledWith("medico-123",
          expect.objectContaining({
            usuario: medicoMock.usuario,
            matricula: medicoMock.matricula,
            nombre: medicoMock.nombre,
          }));
    });
});

// agregar especialidad

describe("agregarEspecialidad", () => {
    test("debe agregar una especialidad correctamente", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.agregarEspecialidad.mockResolvedValue(medicoConEspecialidad);    
        const resultado = await service.agregarEspecialidad("medico-123", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
        });   
        expect(medicoRepository.agregarEspecialidad).toHaveBeenCalledTimes(1);
        expect(resultado.especialidades).toHaveLength(1);
    }); 

    test("debe lanzar BadRequestError si la especialidad ya existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);   
        await expect(service.agregarEspecialidad("medico-123", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        ).rejects.toThrow(BadRequestError);
    }); 
    
    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);    
        await expect(service.agregarEspecialidad("id-inexistente", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        ).rejects.toThrow(NotFoundError);
    }); 

    test("la comparación de nombre de especialidad debe ser case-insensitive", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);   
        await expect(service.agregarEspecialidad("medico-123", {
            nombre: "cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        ).rejects.toThrow(BadRequestError);
    });
});

// actualizar especialidad

describe("actualizarEspecialidad", () => {
    test("debe actualizar una especialidad correctamente", async () => {
        const especialidadActualizada = { ...especialidadMock, costoConsulta: 7000 };
        const medicoActualizado = { ...medicoMock, especialidades: [especialidadActualizada] };   

        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);
        medicoRepository.actualizarEspecialidad.mockResolvedValue(medicoActualizado); 

        const resultado = await service.actualizarEspecialidad("medico-123", "esp-123", {costoConsulta: 7000,});   
        expect(medicoRepository.actualizarEspecialidad).toHaveBeenCalledWith(
          "medico-123", "esp-123", expect.objectContaining({ costoConsulta: 7000, duracionTurnoEnMins: 30 }));
        expect(resultado.especialidades[0].costoConsulta).toBe(7000);
    }); 

    test("debe lanzar NotFoundError si la especialidad no existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);  

        await expect(service.actualizarEspecialidad("medico-123", "esp-inexistente", {costoConsulta: 7000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);   

        await expect(service.actualizarEspecialidad("id-inexistente", "esp-123", {costoConsulta: 7000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe mantener valores actuales si no se envían en el payload", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);
        medicoRepository.actualizarEspecialidad.mockResolvedValue(medicoConEspecialidad); 

        await service.actualizarEspecialidad("medico-123", "esp-123", {});    
        expect(medicoRepository.actualizarEspecialidad).toHaveBeenCalledWith(
          "medico-123",
          "esp-123",
          expect.objectContaining({
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        );
    });
});

  // eliminar especialidad

  describe("eliminarEspecialidad", () => {
    test("debe eliminar una especialidad correctamente", async () => {
      medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);
      medicoRepository.eliminarEspecialidad.mockResolvedValue(medicoMock);

      await service.eliminarEspecialidad("medico-123", "esp-123");

      expect(medicoRepository.eliminarEspecialidad).toHaveBeenCalledWith(
        "medico-123",
        "esp-123"
      );
    });

    test("debe lanzar NotFoundError si la especialidad no existe", async () => {
      medicoRepository.findById.mockResolvedValue(medicoMock);

      await expect(service.eliminarEspecialidad("medico-123", "esp-inexistente")
      ).rejects.toThrow(NotFoundError);
    });

    test("debe lanzar NotFoundError si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);

      await expect(service.eliminarEspecialidad("id-inexistente", "esp-123")
      ).rejects.toThrow(NotFoundError);
    });
  });

});