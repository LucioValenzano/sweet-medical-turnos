import { describe, expect, test } from "@jest/globals";
import Especialidad from "../../domain/entities/Especialidad.js";
import Practica from "../../domain/entities/Practica.js";
import { BadRequestError } from "../../errors/AppError.js";

describe("Especialidad", () => {
    describe("constructor", () => {
        test("debe crear una especialidad correctamente con datos válidos", () => {
            const especialidad = new Especialidad("Cardiología", 30, 5000); 
            expect(especialidad.nombre).toBe("Cardiología");
            expect(especialidad.duracionTurnoEnMins).toBe(30);
            expect(especialidad.costoConsulta).toBe(5000);
        });   

        test("debe lanzar error si el nombre está vacío", () => {
            expect(() => new Especialidad("", 30, 5000)).toThrow(BadRequestError);
        });  
        
        test("debe lanzar error si el nombre no es un string", () => {
            expect(() => new Especialidad(123, 30, 5000)).toThrow(BadRequestError);
        }); 

        test("debe lanzar error si duracionTurnoEnMins es cero", () => {
            expect(() => new Especialidad("Cardiología", 0, 5000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si duracionTurnoEnMins es negativo", () => {
            expect(() => new Especialidad("Cardiología", -10, 5000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si duracionTurnoEnMins es decimal", () => {
            expect(() => new Especialidad("Cardiología", 30.5, 5000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si costoConsulta es negativo", () => {
            expect(() => new Especialidad("Cardiología", 30, -100)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si costoConsulta no es un número", () => {
            expect(() => new Especialidad("Cardiología", 30, "caro")).toThrow(BadRequestError);
        });
    });
});

describe("Practica", () => {
    describe("constructor", () => {
        test("debe crear una práctica correctamente con datos válidos", () => {
            const practica = new Practica("ECG", "Electrocardiograma", 20, 3000);   
            expect(practica.codigo).toBe("ECG");
            expect(practica.nombre).toBe("Electrocardiograma");
            expect(practica.duracionTurnoEnMins).toBe(20);
            expect(practica.costo).toBe(3000);
        });   
        
        test("debe lanzar error si el codigo está vacío", () => {
            expect(() => new Practica("", "Electrocardiograma", 20, 3000)).toThrow(BadRequestError);
        }); 
        
        test("debe lanzar error si el codigo no es un string", () => {
            expect(() => new Practica(123, "Electrocardiograma", 20, 3000)).toThrow(BadRequestError);
        });   
        test("debe lanzar error si el nombre está vacío", () => {
            expect(() => new Practica("ECG", "", 20, 3000)).toThrow(BadRequestError);
        });   
        
        test("debe lanzar error si el nombre no es un string", () => {
            expect(() => new Practica("ECG", 123, 20, 3000)).toThrow(BadRequestError);
        }); 

        test("debe lanzar error si duracionTurnoEnMins es cero", () => {
            expect(() => new Practica("ECG", "Electrocardiograma", 0, 3000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si duracionTurnoEnMins es negativo", () => {
            expect(() => new Practica("ECG", "Electrocardiograma", -10, 3000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si duracionTurnoEnMins es decimal", () => {
            expect(() => new Practica("ECG", "Electrocardiograma", 20.5, 3000)).toThrow(BadRequestError);
        });   

        test("debe lanzar error si costo es negativo", () => {
            expect(() => new Practica("ECG", "Electrocardiograma", 20, -100)).toThrow(BadRequestError);
        });   
        
        test("debe lanzar error si costo no es un número", () => {
            expect(() => new Practica("ECG", "Electrocardiograma", 20, "caro")).toThrow(BadRequestError);
        });
    });
});