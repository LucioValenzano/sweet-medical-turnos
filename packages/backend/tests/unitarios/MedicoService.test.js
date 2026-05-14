import { describe, expect, test, jest, beforeEach } from "@jest/globals";
import { MedicoService } from "../../services/medico.service.js";
import { BadRequestError, NotFoundError } from "../../errors/AppError.js";
import { Errores } from "../../domain/enums/Messages.js";

describe("MedicoService - Unitarios", () => {
    let medicoRepository;
    let service;    
    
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

});