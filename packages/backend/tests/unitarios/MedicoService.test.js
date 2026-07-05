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
    _id: "507f1f77bcf86cd799439020",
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

const medicoConDisponibilidad = {
    ...medicoConEspecialidad,
    disponibilidades: [
        {
            diaSemana: 1,
            horaDesde: "09:00",
            horaHasta: "13:00",
            sede: "Clinica Centro",
        },
    ],
};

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
      service = new MedicoService({ medicoRepositoryInstance: medicoRepository });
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
      const resultado = await service.obtenerMedicoPorId("507f1f77bcf86cd799439020");
      expect(resultado).toEqual(medicoMock);
    });

    test("debe lanzar NotFoundError si el médico no existe", async () => {
      medicoRepository.findById.mockResolvedValue(null);
      await expect(service.obtenerMedicoPorId("507f1f77bcf86cd799439021")
      ).rejects.toThrow(NotFoundError);
    });
});

// actualizar medico

describe("actualizarMedico", () => {
    test("debe actualizar los datos del médico correctamente", async () => {
        const medicoActualizado = { ...medicoMock, nombre: "Juan Actualizado" };
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.update.mockResolvedValue(medicoActualizado); 
        const resultado = await service.actualizarMedico("507f1f77bcf86cd799439020", {
          nombre: "Juan Actualizado",
        });   
        expect(medicoRepository.update).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(medicoActualizado);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);    
        await expect(service.actualizarMedico("507f1f77bcf86cd799439021", { nombre: "Cualquiera" })
        ).rejects.toThrow(NotFoundError);
    });

    test("debe mantener valores actuales si no se envían en el payload", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.update.mockResolvedValue(medicoMock);    
        await service.actualizarMedico("507f1f77bcf86cd799439020", {}); 
        expect(medicoRepository.update).toHaveBeenCalledWith("507f1f77bcf86cd799439020",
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
        const resultado = await service.agregarEspecialidad("507f1f77bcf86cd799439020", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
        });   
        expect(medicoRepository.agregarEspecialidad).toHaveBeenCalledTimes(1);
        expect(resultado.especialidades).toHaveLength(1);
    }); 

    test("debe lanzar BadRequestError si la especialidad ya existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);   
        await expect(service.agregarEspecialidad("507f1f77bcf86cd799439020", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        ).rejects.toThrow(BadRequestError);
    }); 
    
    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);    
        await expect(service.agregarEspecialidad("507f1f77bcf86cd799439021", {
            nombre: "Cardiología",
            duracionTurnoEnMins: 30,
            costoConsulta: 5000,
          })
        ).rejects.toThrow(NotFoundError);
    }); 

    test("la comparación de nombre de especialidad debe ser case-insensitive", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);   
        await expect(service.agregarEspecialidad("507f1f77bcf86cd799439020", {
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

        const resultado = await service.actualizarEspecialidad("507f1f77bcf86cd799439020", "esp-123", {costoConsulta: 7000,});   
        expect(medicoRepository.actualizarEspecialidad).toHaveBeenCalledWith(
          "507f1f77bcf86cd799439020", "esp-123", expect.objectContaining({ costoConsulta: 7000, duracionTurnoEnMins: 30 }));
        expect(resultado.especialidades[0].costoConsulta).toBe(7000);
    }); 

    test("debe lanzar NotFoundError si la especialidad no existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);  

        await expect(service.actualizarEspecialidad("507f1f77bcf86cd799439020", "esp-inexistente", {costoConsulta: 7000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);   

        await expect(service.actualizarEspecialidad("507f1f77bcf86cd799439021", "esp-123", {costoConsulta: 7000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe mantener valores actuales si no se envían en el payload", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConEspecialidad);
        medicoRepository.actualizarEspecialidad.mockResolvedValue(medicoConEspecialidad); 

        await service.actualizarEspecialidad("507f1f77bcf86cd799439020", "esp-123", {});    
        expect(medicoRepository.actualizarEspecialidad).toHaveBeenCalledWith(
            "507f1f77bcf86cd799439020",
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

        await service.eliminarEspecialidad("507f1f77bcf86cd799439020", "esp-123");    
        expect(medicoRepository.eliminarEspecialidad).toHaveBeenCalledWith(
          "507f1f77bcf86cd799439020",
          "esp-123"
        );
    });

    test("debe lanzar NotFoundError si la especialidad no existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);    

        await expect(service.eliminarEspecialidad("507f1f77bcf86cd799439020", "esp-inexistente")
        ).rejects.toThrow(NotFoundError);
    });

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);  

        await expect(service.eliminarEspecialidad("507f1f77bcf86cd799439021", "esp-123")
        ).rejects.toThrow(NotFoundError);
    });
});

// agregar práctica

describe("agregarPractica", () => {
    test("debe agregar una práctica correctamente", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);
        medicoRepository.agregarPractica.mockResolvedValue(medicoConPractica);    

        const resultado = await service.agregarPractica("507f1f77bcf86cd799439020", {
            codigo: "ECG",
            nombre: "Electrocardiograma",
            duracionTurnoEnMins: 20,
            costo: 3000,
        });   
        expect(medicoRepository.agregarPractica).toHaveBeenCalledTimes(1);
        expect(resultado.practicas).toHaveLength(1);
    }); 

    test("debe lanzar BadRequestError si la práctica ya existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConPractica);   

        await expect(service.agregarPractica("507f1f77bcf86cd799439020", {
              codigo: "ECG",
              nombre: "Electrocardiograma",
              duracionTurnoEnMins: 20,
              costo: 3000,
            })
        ).rejects.toThrow(BadRequestError);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);    

        await expect(service.agregarPractica("507f1f77bcf86cd799439021", {
            codigo: "ECG",
            nombre: "Electrocardiograma",
            duracionTurnoEnMins: 20,
            costo: 3000,
          })
        ).rejects.toThrow(NotFoundError);
    }); 

    test("la comparación de código debe ser case-insensitive", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConPractica);   

        await expect(service.agregarPractica("507f1f77bcf86cd799439020", {
            codigo: "ecg",
            nombre: "Electrocardiograma",
            duracionTurnoEnMins: 20,
            costo: 3000,
          })
        ).rejects.toThrow(BadRequestError);
    });
});

  // actualizar práctica

describe("actualizarPractica", () => {
    test("debe actualizar una práctica correctamente", async () => {
        const practicaActualizada = { ...practicaMock, costo: 4000 };
        const medicoActualizado = { ...medicoMock, practicas: [practicaActualizada] };    

        medicoRepository.findById.mockResolvedValue(medicoConPractica);
        medicoRepository.actualizarPractica.mockResolvedValue(medicoActualizado); 

        const resultado = await service.actualizarPractica("507f1f77bcf86cd799439020", "prac-123", {costo: 4000,});   
        expect(medicoRepository.actualizarPractica).toHaveBeenCalledWith(
            "507f1f77bcf86cd799439020",
            "prac-123",
            expect.objectContaining({ costo: 4000, duracionTurnoEnMins: 20 })
        );
        expect(resultado.practicas[0].costo).toBe(4000);
    }); 

    test("debe lanzar NotFoundError si la práctica no existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);  

        await expect(service.actualizarPractica("507f1f77bcf86cd799439020", "prac-inexistente", {costo: 4000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null); 

        await expect(service.actualizarPractica("507f1f77bcf86cd799439021", "prac-123", {costo: 4000,})
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe mantener valores actuales si no se envían en el payload", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConPractica);
        medicoRepository.actualizarPractica.mockResolvedValue(medicoConPractica); 

        await service.actualizarPractica("507f1f77bcf86cd799439020", "prac-123", {});   
        expect(medicoRepository.actualizarPractica).toHaveBeenCalledWith(
            "507f1f77bcf86cd799439020",
            "prac-123",
            expect.objectContaining({
                duracionTurnoEnMins: 20,
                costo: 3000,
            }));
    });
});

// eliminar práctica

describe("eliminarPractica", () => {
    test("debe eliminar una práctica correctamente", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConPractica);
        medicoRepository.eliminarPractica.mockResolvedValue(medicoMock);  

        await service.eliminarPractica("507f1f77bcf86cd799439020", "prac-123"); 
        expect(medicoRepository.eliminarPractica).toHaveBeenCalledWith("507f1f77bcf86cd799439020", "prac-123");
    }); 

    test("debe lanzar NotFoundError si la práctica no existe", async () => {
        medicoRepository.findById.mockResolvedValue(medicoMock);  

        await expect(service.eliminarPractica("507f1f77bcf86cd799439020", "prac-inexistente")
        ).rejects.toThrow(NotFoundError);
    }); 

    test("debe lanzar NotFoundError si el médico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);   

        await expect(service.eliminarPractica("507f1f77bcf86cd799439021", "prac-123")
        ).rejects.toThrow(NotFoundError);
    });
});

describe("consultarDisponibilidadPorServicio", () => {
    test("retorna disponibilidades y datos de la especialidad", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConDisponibilidad);

        const resultado = await service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {
            especialidad: "Cardiología",
        });

        expect(resultado.medicoId).toBe("507f1f77bcf86cd799439020");
        expect(resultado.servicio).toEqual(
            expect.objectContaining({
                tipo: "ESPECIALIDAD",
                nombre: "Cardiología",
                duracionTurnoEnMins: 30,
                costoConsulta: 5000,
            }),
        );
        expect(resultado.disponibilidades).toHaveLength(1);
        expect(resultado.disponibilidades[0]).toEqual(
            expect.objectContaining({
                diaSemana: "LUNES",
                horaDesde: "09:00",
                horaHasta: "13:00",
                sede: "Clinica Centro",
            }),
        );
    });

    test("retorna disponibilidades y datos de la practica por codigo", async () => {
        medicoRepository.findById.mockResolvedValue({
            ...medicoConPractica,
            disponibilidades: medicoConDisponibilidad.disponibilidades,
        });

        const resultado = await service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {
            codigoPractica: "ECG",
        });

        expect(resultado.servicio).toEqual(
            expect.objectContaining({
                tipo: "PRACTICA",
                codigo: "ECG",
                nombre: "Electrocardiograma",
                duracionTurnoEnMins: 20,
                costo: 3000,
            }),
        );
        expect(resultado.disponibilidades).toHaveLength(1);
    });

    test("retorna disponibilidades y datos de la practica por nombre", async () => {
        medicoRepository.findById.mockResolvedValue({
            ...medicoConPractica,
            disponibilidades: medicoConDisponibilidad.disponibilidades,
        });

        const resultado = await service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {
            practica: "Electrocardiograma",
        });

        expect(resultado.servicio.tipo).toBe("PRACTICA");
        expect(resultado.servicio.nombre).toBe("Electrocardiograma");
    });

    test("lanza error si no indica especialidad ni practica", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConDisponibilidad);

        await expect(
            service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {}),
        ).rejects.toThrow(Errores.SERVICIO.NO_INDICADO);
    });

    test("lanza error si indica especialidad y practica a la vez", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConDisponibilidad);

        await expect(
            service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {
                especialidad: "Cardiología",
                practica: "Electrocardiograma",
            }),
        ).rejects.toThrow(Errores.SERVICIO.FILTRO_INVALIDO);
    });

    test("lanza error si el medico no tiene la especialidad indicada", async () => {
        medicoRepository.findById.mockResolvedValue(medicoConDisponibilidad);

        await expect(
            service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439020", {
                especialidad: "Dermatologia",
            }),
        ).rejects.toThrow(Errores.AGENDA.MEDICO_NO_HABILITADO);
    });

    test("lanza NotFoundError si el medico no existe", async () => {
        medicoRepository.findById.mockResolvedValue(null);

        await expect(
            service.consultarDisponibilidadPorServicio("507f1f77bcf86cd799439021", {
                especialidad: "Cardiología",
            }),
        ).rejects.toThrow(NotFoundError);
    });
});
});