import mongoose from "mongoose";
import Agenda from "../domain/services/Agenda.js";
import EstadoTurno from "../domain/enums/EstadoTurno.js";
import { Turno } from "../domain/entities/Turno.js";
import { TurnoDisponibleDTO } from "../dto/TurnoDisponibleDTO.js";
import { TurnoHistorialDTO } from "../dto/TurnoHistorialDTO.js";
import { Errores } from "../domain/enums/Messages.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { TurnoRepository } from "../repository/turno.repository.js";
import medicoService from "./medico.service.js";
import pacienteService from "./paciente.service.js";
import { notificacionService } from "./notificacion.service.js";
import { PlanService } from "./plan.service.js";

export class TurnoService {
    static MINIMO_MS_CANCELACION = 60 * 60 * 1000;

    constructor({
        turnoRepository = new TurnoRepository(),
        notificationService = notificacionService,
        planService = new PlanService(),
        medicoServiceInstance = medicoService,
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.notificationService = notificationService;
        this.planService = planService;
        this.medicoService = medicoServiceInstance;
        this.agenda = new Agenda();
    }

    async buscarTurnos({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        numeroPagina = Number(numeroPagina);
        limitePorPagina = Number(limitePorPagina);

        this.#validarPaginacion(numeroPagina, limitePorPagina);

        const { turnos, totalTurnos } = await this.turnoRepository.obtenerTurnosPaginados(
            numeroPagina,
            limitePorPagina,
            filtros,
        );

        const turnosMapeados = turnos.map((turno) => this.#serializar(turno));

        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);

        return {
            turnos: turnosMapeados,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos,
        };
    }

    async buscarDisponibles({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        numeroPagina = Number(numeroPagina);
        limitePorPagina = Number(limitePorPagina);

        this.#validarPaginacion(numeroPagina, limitePorPagina);
        this.#validarFiltros(filtros);

        const filtrosBase = this.#construirFiltrosBaseBusquedaDisponibles(filtros);
        const turnosDisponibles = await this.turnoRepository.obtenerDisponibles(filtrosBase);
        const medicosCache = new Map();

        const turnosFiltrados = [];

        for (const turno of turnosDisponibles) {
            const turnoConServicio = await this.#resolverServicioParaBusqueda(turno, filtros, medicosCache);

            if (!turnoConServicio) {
                continue;
            }

            const cobertura = await this.#calcularCoberturaDelTurno(turnoConServicio, filtros);
            const turnoConCobertura = {
                ...turnoConServicio,
                cobertura: cobertura.tipo,
                montoPaciente: cobertura.montoPaciente,
            };

            if (!this.#cumpleFiltroCosto(turnoConCobertura, filtros)) {
                continue;
            }

            turnosFiltrados.push(this.#toResponse(turnoConCobertura));
        }

        const turnosOrdenados = this.#ordenarTurnosDisponibles(turnosFiltrados, filtros);
        const totalTurnos = turnosOrdenados.length;
        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);
        const skip = (numeroPagina - 1) * limitePorPagina;
        const turnosPaginados = turnosOrdenados.slice(skip, skip + limitePorPagina);

        return {
            turnos: turnosPaginados,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos,
        };
    }

    async obtenerHistorialPorPaciente(pacienteId, { numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
        numeroPagina = Number(numeroPagina);
        limitePorPagina = Number(limitePorPagina);

        this.#validarPaginacion(numeroPagina, limitePorPagina);
        await this.#resolverPacienteParaTurno(pacienteId);

        const { turnos, totalTurnos } = await this.turnoRepository.obtenerPorPaciente(
            pacienteId,
            { numeroPagina, limitePorPagina, filtros },
        );

        const turnosHistorial = turnos.map((turno) => new TurnoHistorialDTO(turno));
        const totalPaginas = totalTurnos === 0 ? 0 : Math.ceil(totalTurnos / limitePorPagina);

        return {
            turnos: turnosHistorial,
            numeroPagina,
            limitePorPagina,
            totalPaginas,
            totalTurnos,
        };
    }

    async reservarTurno(turnoId, pacienteId, servicio = null) {
        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId); // Buscar metodo en commits viejos
        const turno = this.#reconstruirTurno(turnoPersistido); // Buscar metodo en commits viejos
        const paciente = await this.#resolverPacienteParaTurno(pacienteId);
        turno.paciente = paciente;

        // TODO: validar en otro metodo
        if (new Date(turnoPersistido.fechaHora).getTime() <= Date.now()) {
            throw new BadRequestError(Errores.TURNO.YA_PASADO);
        }

        if (servicio != null) {
            this.#validarServicioReserva(servicio);
            const medico = await this.medicoService.obtenerEntidadMedicoPorId(turnoPersistido.medico.id);
            const { practica, especialidad, costo } = this.#resolverServicio(medico, turnoPersistido, servicio);
            turno.practica = practica;
            turno.especialidad = especialidad;
            turno.costo = costo;
        }

        const motivo = "Reserva de turno por parte del paciente";
        const notification = this.actualizarEstado(turno, EstadoTurno.RESERVADO, paciente, motivo);
        if (notification) {
            await this.#guardarNotificacionSiCorresponde(notification);
        }

        const actualizado = await this.turnoRepository.actualizar(turnoId, {
            paciente: turno.paciente,
            practica: turno.practica,
            especialidad: turno.especialidad,
            costo: turno.costo,
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) => this.#serializarCambioEstado(cambio)),
        });

        return this.#serializar(actualizado);
    }

    actualizarEstado(turno, estado, paciente, motivo) {
        return turno.actualizarEstado(estado, paciente, motivo);
    }

    async #obtenerTurnoPersistidoPorId(turnoId) {
        this.#validarTurnoId(turnoId);

        const turno = await this.turnoRepository.obtenerPorId(turnoId);

        if (!turno) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return turno;
    }

    #reconstruirTurno(turnoPersistido) {
        const turno = new Turno(
            turnoPersistido.medico,
            new Date(turnoPersistido.fechaHora),
            turnoPersistido.sede,
        );

        turno.id = String(turnoPersistido._id);
        turno.paciente = turnoPersistido.paciente ?? null;
        turno.practica = turnoPersistido.practica ?? null;
        turno.especialidad = turnoPersistido.especialidad ?? null;
        turno.estado = turnoPersistido.estado;
        turno.costo = turnoPersistido.costo ?? null;
        turno.historialEstados = turnoPersistido.historialEstados ?? [];

        return turno;
    }


    #resolverServicio(medico, turnoPersistido, servicio) {
        const esPractica = typeof servicio?.codigo === "string" && servicio.codigo.trim() !== "";

        if (esPractica) {
            const codigoServicio = String(servicio.codigo).trim().toLowerCase();
            const practicaMedico = medico.practicas.find(
                (practica) => String(practica?.codigo ?? "").trim().toLowerCase() === codigoServicio,
            );

            if (!codigoServicio || !practicaMedico) {
                throw new BadRequestError(Errores.AGENDA.MEDICO_NO_HABILITADO);
            }

            return {
                practica: this.#serializarPracticaTurno(practicaMedico),
                especialidad: null,
                costo: Number(practicaMedico.costo),
            };
        }

        const nombreServicio = String(servicio.nombre ?? "").trim().toLowerCase();
        const especialidadMedico = medico.especialidades.find(
            (especialidad) => String(especialidad?.nombre ?? "").trim().toLowerCase() === nombreServicio,
        );

        if (!nombreServicio || !especialidadMedico) {
            throw new BadRequestError(Errores.AGENDA.MEDICO_NO_HABILITADO);
        }

        return {
            practica: null,
            especialidad: this.#serializarEspecialidadTurno(especialidadMedico),
            costo: Number(especialidadMedico.costoConsulta),
        };
    }

    #serializarEspecialidadTurno(especialidad) {
        return {
            id: String(especialidad.id ?? especialidad._id ?? ""),
            nombre: especialidad.nombre,
            duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
            costoConsulta: especialidad.costoConsulta,
        };
    }

    #serializarPracticaTurno(practica) {
        return {
            id: String(practica.id ?? practica._id ?? ""),
            codigo: practica.codigo,
            nombre: practica.nombre,
            duracionTurnoEnMins: practica.duracionTurnoEnMins,
            costo: practica.costo,
        };
    }

    #validarServicioReserva(servicio) {
        if (!servicio || typeof servicio !== "object" || Array.isArray(servicio)) {
            throw new BadRequestError("servicio es obligatorio");
        }

        const esPractica = typeof servicio.codigo === "string" && servicio.codigo.trim() !== "";

        if (esPractica) {
            return;
        }

        if (typeof servicio.nombre !== "string" || servicio.nombre.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("servicio.nombre"));
        }
    }

    async cancelarTurno(turnoId, { pacienteId, medicoId, motivo } = {}) {
        if (typeof motivo !== "string" || motivo.trim() === "") {
            throw new BadRequestError(Errores.TIPO.STRING_INVALIDO("motivo"));
        }

        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);
        const turno = this.#reconstruirTurno(turnoPersistido);
        const quienCancela = await this.#resolverQuienCancela(turno, turnoPersistido, {
            pacienteId,
            medicoId,
        });

        const msFaltantes = new Date(turnoPersistido.fechaHora).getTime() - Date.now();

        if (msFaltantes < TurnoService.MINIMO_MS_CANCELACION) {
            throw new BadRequestError(Errores.TURNO.ANTICIPACION_INSUFICIENTE);
        }

        const notification = turno.actualizarEstado(
            EstadoTurno.CANCELADO,
            quienCancela,
            motivo.trim(),
        );

        if (notification) {
            await this.#guardarNotificacionSiCorresponde(notification);
        }

        const turnoActualizado = await this.turnoRepository.actualizar(turnoId, {
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) => this.#serializarCambioEstado(cambio)),
        });

        return this.#serializar(turnoActualizado);
    }

    async confirmarTurno(turnoId, medicoId) {
        this.#validarTurnoId(turnoId);
        this.#validarMedicoId(medicoId);

        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);

        if (String(turnoPersistido.medico?.id) !== String(medicoId)) {
            throw new BadRequestError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
        }

        const medico = await this.medicoService.obtenerEntidadMedicoPorId(medicoId);
        const turno = this.#reconstruirTurno(turnoPersistido);

        const motivo = "Turno confirmado por el médico";
        const notification = turno.actualizarEstado(
            EstadoTurno.CONFIRMADO,
            medico,
            motivo,
        );

        if (notification) {
            await this.#guardarNotificacionSiCorresponde(notification);
        }

        const turnoActualizado = await this.turnoRepository.actualizar(turnoId, {
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) =>
                this.#serializarCambioEstado(cambio),
            ),
        });

        return this.#serializar(turnoActualizado);
    }

    async #guardarNotificacionSiCorresponde(notification) {
        if (!notification?.destinatario) {
            return;
        }

        await this.notificationService.save(this.#mapearNotificacion(notification));
    }

    async marcarTurnoComoRealizado(turnoId, medicoId) {
        this.#validarTurnoId(turnoId);
        this.#validarMedicoId(medicoId);

        const turnoPersistido = await this.#obtenerTurnoPersistidoPorId(turnoId);

        if (String(turnoPersistido.medico?.id) !== String(medicoId)) {
            throw new BadRequestError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
        }

        const medico = await this.medicoService.obtenerEntidadMedicoPorId(medicoId);
        const turno = this.#reconstruirTurno(turnoPersistido);

        const motivo = "Turno marcado como realizado por el médico";
        const notification = turno.actualizarEstado(
            EstadoTurno.REALIZADO,
            medico,
            motivo,
        );

        if (notification) {
            await this.#guardarNotificacionSiCorresponde(notification);
        }

        const turnoActualizado = await this.turnoRepository.actualizar(turnoId, {
            estado: turno.estado,
            historialEstados: turno.historialEstados.map((cambio) =>
                this.#serializarCambioEstado(cambio),
            ),
        });

        return this.#serializar(turnoActualizado);
    }

    generarTurnosDisponiblesAsync(medicoId, cantidadDias = 30, duracion) {
        setImmediate(async () => {
            try {
                await this.generarTurnosDisponibles(medicoId, cantidadDias, duracion);
            } catch (error) {
                console.error("Error generando turnos:", error);
            }
        });

        return {
            message: "La generacion de turnos fue iniciada correctamente",
            medicoId,
            cantidadDias,
            duracion,
        };
    }

    async generarTurnosDisponibles(medicoId, cantidadDias, duracion) {
        const medico = await medicoService.obtenerEntidadMedicoPorId(medicoId);
        // TODO: Validar dias y duracion
        const dias = Number(cantidadDias) > 0 ? Number(cantidadDias) : 30;
        const duracionMinutos = this.#resolverDuracionGeneracion(medico, duracion);

        await this.turnoRepository.eliminarDisponiblesFuturosPorMedico(medicoId);
        this.agenda.refrescarTurnosSegunDisponibilidad(medico);
        await this.#sincronizarAgendaConPersistencia(medicoId, medico);

        const turnos = this.agenda.generarTurnosPara(medico, dias, duracionMinutos);

        if (turnos.length === 0) {
            return [];
        }

        try {
            const guardados = await this.turnoRepository.guardarMuchos(turnos);

            if (guardados.length === 0) {
                this.#revertirTurnosEnAgenda(turnos);
            }

            return turnos.map((turno) => this.#serializar(turno));
        } catch (error) {
            this.#revertirTurnosEnAgenda(turnos);
            throw error;
        }
    }

    regenerarTurnosPorCambioDisponibilidadAsync(medicoId, cantidadDias = 30, duracion) {
        setImmediate(async () => {
            try {
                await this.regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias, duracion);
            } catch (error) {
                console.error("Error regenerando turnos:", error);
            }
        });

        return {
            message: "La regeneracion de turnos por cambio de disponibilidad fue iniciada correctamente",
            medicoId,
            cantidadDias,
            duracion,
        };
    }

    async #obtenerEntidadTurnoPorId(turnoId) {
        this.#validarTurnoId(turnoId);

        const turno = await this.turnoRepository.obtenerPorId(turnoId);

        if (!turno) {
            throw new NotFoundError(Errores.ELEMENTO.NO_ENCONTRADO);
        }

        return turno;
    }

    async regenerarTurnosPorCambioDisponibilidad(medicoId, cantidadDias, duracion) {
        return this.generarTurnosDisponibles(medicoId, cantidadDias, duracion);
    }

    #resolverDuracionGeneracion(medico, duracionManual) {
        const duracionNumerica = Number(duracionManual);

        if (Number.isInteger(duracionNumerica) && duracionNumerica > 0) {
            return duracionNumerica;
        }

        const duracionesServicios = [
            ...(medico.especialidades ?? []).map((especialidad) => Number(especialidad?.duracionTurnoEnMins)),
            ...(medico.practicas ?? []).map((practica) => Number(practica?.duracionTurnoEnMins)),
        ].filter((duracion) => Number.isInteger(duracion) && duracion > 0);

        if (duracionesServicios.length === 0) {
            return 30;
        }

        return Math.min(...duracionesServicios);
    }

    async #sincronizarAgendaConPersistencia(medicoId, medico) {
        this.agenda.refrescarTurnosSegunDisponibilidad(medico);

        const turnosPersistidos =
            await this.turnoRepository.obtenerDisponiblesFuturosPorMedico(medicoId);

        for (const documento of turnosPersistidos) {
            const turno = new Turno(medico, documento.fechaHora, documento.sede);
            turno.id = documento._id?.toString?.() ?? documento.id;
            turno.estado = documento.estado;
            this.agenda.registrarTurnoPersistido(turno);
        }
    }

    #revertirTurnosEnAgenda(turnosGenerados) {
        const idsGenerados = new Set(turnosGenerados.map((turno) => turno.id));

        this.agenda.historialTurnos = this.agenda.historialTurnos.filter(
            (turno) => !idsGenerados.has(turno.id),
        );
    }

    #toResponse(turnoConCobertura) {
        return new TurnoDisponibleDTO(turnoConCobertura);
    }

    #construirFiltrosBaseBusquedaDisponibles(filtros) {
        return {
            medicoId: filtros.medicoId,
            medicoNombre: filtros.medicoNombre,
            sede: filtros.sede,
            fechaHoraDesde: filtros.fechaHoraDesde,
            fechaHoraHasta: filtros.fechaHoraHasta,
        };
    }

    async #resolverServicioParaBusqueda(turno, filtros, medicosCache) {
        if (filtros.especialidad !== undefined) {
            return await this.#resolverEspecialidadParaBusqueda(turno, filtros.especialidad, medicosCache);
        }

        if (filtros.practica !== undefined) {
            return await this.#resolverPracticaParaBusqueda(turno, filtros.practica, medicosCache);
        }

        return turno;
    }

    async #resolverEspecialidadParaBusqueda(turno, especialidadBuscada, medicosCache) {
        const nombreBuscado = String(especialidadBuscada).trim().toLowerCase();
        const especialidadTurno = String(turno.especialidad?.nombre ?? "").trim().toLowerCase();

        if (especialidadTurno) {
            return especialidadTurno === nombreBuscado ? turno : null;
        }

        if (!this.#tieneMedicoValido(turno)) {
            return null;
        }

        const medico = await this.#obtenerMedicoCacheado(turno.medico?.id, medicosCache);

        if (!medico) {
            return null;
        }

        const especialidadMedico = medico.especialidades.find(
            (especialidad) => String(especialidad?.nombre ?? "").trim().toLowerCase() === nombreBuscado,
        );

        if (!especialidadMedico) {
            return null;
        }

        return {
            ...turno,
            especialidad: this.#serializarEspecialidadTurno(especialidadMedico),
            practica: null,
            costo: Number(especialidadMedico.costoConsulta),
        };
    }

    async #resolverPracticaParaBusqueda(turno, practicaBuscada, medicosCache) {
        const nombreBuscado = String(practicaBuscada).trim().toLowerCase();
        const practicaTurno = String(turno.practica?.nombre ?? "").trim().toLowerCase();

        if (practicaTurno) {
            return practicaTurno === nombreBuscado ? turno : null;
        }

        if (!this.#tieneMedicoValido(turno)) {
            return null;
        }

        const medico = await this.#obtenerMedicoCacheado(turno.medico?.id, medicosCache);

        if (!medico) {
            return null;
        }

        const practicaMedico = medico.practicas.find(
            (practica) => String(practica?.nombre ?? "").trim().toLowerCase() === nombreBuscado,
        );

        if (!practicaMedico) {
            return null;
        }

        return {
            ...turno,
            practica: this.#serializarPracticaTurno(practicaMedico),
            especialidad: null,
            costo: Number(practicaMedico.costo),
        };
    }

    #tieneMedicoValido(turno) {
        const medicoId = String(turno?.medico?.id ?? "").trim();
        return medicoId !== "" && mongoose.isValidObjectId(medicoId);
    }

    async #obtenerMedicoCacheado(medicoId, medicosCache) {
        const key = String(medicoId ?? "").trim();

        if (!key || !mongoose.isValidObjectId(key)) {
            return null;
        }

        if (!medicosCache.has(key)) {
            medicosCache.set(key, await this.medicoService.obtenerEntidadMedicoPorId(key));
        }

        return medicosCache.get(key);
    }

    #cumpleFiltroCosto(turno, filtros) {
        if (filtros.costoMin !== undefined && Number(turno.costo ?? 0) < Number(filtros.costoMin)) {
            return false;
        }

        if (filtros.costoMax !== undefined && Number(turno.costo ?? 0) > Number(filtros.costoMax)) {
            return false;
        }

        return true;
    }

    #ordenarTurnosDisponibles(turnos, filtros) {
        const direccion = filtros.direccion === "desc" ? -1 : 1;
        const ordenarPorCosto = filtros.ordenarPor === "costo";

        return [...turnos].sort((a, b) => {
            if (ordenarPorCosto) {
                const costoA = Number(a.costo ?? Number.MAX_SAFE_INTEGER);
                const costoB = Number(b.costo ?? Number.MAX_SAFE_INTEGER);

                if (costoA !== costoB) {
                    return (costoA - costoB) * direccion;
                }
            }

            const fechaA = new Date(a.fechaHora).getTime();
            const fechaB = new Date(b.fechaHora).getTime();
            return (fechaA - fechaB) * direccion;
        });
    }

    async #calcularCoberturaDelTurno(turno, filtros) {
        const plan = await this.planService.obtenerPorId(filtros.planId);

        if (!plan) {
            return {
                tipo: "NO_CUBIERTA",
                montoPaciente: turno.costo,
            };
        }

        if (turno.practica || turno.especialidad) {
            const coberturaNivel = plan.obtenerCobertura(turno.practica || turno.especialidad);
            const montoPaciente = plan.calcularMontoPaciente(turno);

            return {
                tipo: coberturaNivel ?? "NO_CUBIERTA",
                montoPaciente,
            };
        }

        return {
            tipo: "NO_CUBIERTA",
            montoPaciente: turno.costo,
        };
    }

    #mapearNotificacion(notification) {
        return {
            destinatario: this.#mapearUsuarioNotificacion(notification.destinatario),
            remitente: this.#mapearUsuarioNotificacion(notification.remitente),
            mensaje: notification.mensaje,
            fechaHoraCreacion: notification.fechaHoraCreacion,
            fechaHoraLeida: notification.fechaHoraLeida,
            leida: notification.leida,
        };
    }

    #mapearUsuarioNotificacion(usuario) {
        if (usuario == null) {
            throw new BadRequestError("No se pudo resolver el id del usuario de la notificacion");
        }

        if (typeof usuario === "string" && usuario.trim()) {
            return {
                id: usuario.trim(),
                nombreUsuario: usuario.trim(),
            };
        }

        const candidatos = [
            typeof usuario?.usuario === "string" ? usuario.usuario : null,
            usuario?.usuario?.id,
            usuario?.usuario?.nombreUsuario,
            usuario?.id,
            usuario?._id != null ? String(usuario._id) : null,
            usuario?.email,
            usuario?.nombreUsuario,
            usuario?.nombre,
        ];
        const id = candidatos.find((valor) => typeof valor === "string" && valor.trim() !== "");
        const nombreUsuario =
            usuario?.nombreUsuario ??
            usuario?.usuario?.nombreUsuario ??
            (typeof usuario?.usuario === "string" ? usuario.usuario : undefined) ??
            usuario?.nombre;

        if (!id) {
            throw new BadRequestError("No se pudo resolver el id del usuario de la notificacion");
        }

        return {
            id: String(id).trim(),
            nombreUsuario,
            email: usuario?.email ?? usuario?.usuario?.email,
        };
    }

    #serializar(turno) {
        return {
            id: String(turno._id ?? turno.id),
            medico: {
                id: turno.medico?.id,
                nombre: turno.medico?.nombre,
                matricula: turno.medico?.matricula,
            },
            paciente: turno.paciente,
            fechaHora: turno.fechaHora.toLocaleString("es-AR", {
                timeZone: "America/Argentina/Buenos_Aires",
            }),
            sede: turno.sede,
            practica: turno.practica,
            especialidad: turno.especialidad,
            estado: turno.estado,
            costo: turno.costo,
            historialEstados: turno.historialEstados ?? [],
        };
    }

    #serializarCambioEstado(cambio) {
        return {
            fechaHoraIngreso: cambio.fechaHoraIngreso,
            estado: cambio.estado,
            usuario: cambio.usuario,
            motivo: cambio.motivo,
        };
    }

    #validarPaginacion(numeroPagina, limitePorPagina) {
        if (!Number.isInteger(numeroPagina) || numeroPagina < 1) {
            throw new BadRequestError(Errores.TIPO.PAGINA_INVALIDA);
        }

        if (!Number.isInteger(limitePorPagina) || limitePorPagina < 1) {
            throw new BadRequestError(Errores.TIPO.LIMITE_INVALIDO);
        }
    }

    #validarTurnoId(turnoId) {
        if (typeof turnoId !== "string" || turnoId.trim() === "" || !mongoose.isValidObjectId(turnoId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }
    }

    #validarMedicoId(medicoId) {
        if (typeof medicoId !== "string" || medicoId.trim() === "" || !mongoose.isValidObjectId(medicoId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }
    }

    async #resolverQuienCancela(turno, turnoPersistido, { pacienteId, medicoId }) {
        const cancelaPaciente =
            pacienteId !== undefined && pacienteId !== null && String(pacienteId).trim() !== "";
        const cancelaMedico =
            medicoId !== undefined && medicoId !== null && String(medicoId).trim() !== "";

        if (cancelaPaciente === cancelaMedico) {
            throw new BadRequestError(Errores.TURNO.CANCELACION_ACTOR_INVALIDO);
        }

        if (cancelaMedico) {
            this.#validarMedicoId(medicoId);

            if (String(turnoPersistido.medico?.id) !== String(medicoId)) {
                throw new BadRequestError(Errores.TURNO.MEDICO_NO_AUTORIZADO);
            }

            if (![EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.DISPONIBLE].includes(turno.estado)) {
                throw new BadRequestError(Errores.TURNO.NO_CANCELABLE);
            }

            return this.medicoService.obtenerEntidadMedicoPorId(medicoId);
        }

        const paciente = await this.#resolverPacienteParaTurno(pacienteId);

        if (![EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO].includes(turno.estado)) {
            throw new BadRequestError(Errores.TURNO.NO_CANCELABLE);
        }

        if (
            turno.paciente?.id &&
            String(turno.paciente.id) !== String(paciente.id)
        ) {
            throw new BadRequestError(Errores.TURNO.PACIENTE_NO_AUTORIZADO);
        }

        return paciente;
    }

    async #resolverPacienteParaTurno(pacienteId) {
        if (
            typeof pacienteId !== "string" ||
            pacienteId.trim() === "" ||
            !mongoose.isValidObjectId(pacienteId)
        ) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }

        const paciente = await pacienteService.obtenerPacientePorId(pacienteId.trim());

        return {
            id: paciente.id,
            usuario: paciente.usuario,
            nombre: paciente.nombre,
            dni: paciente.dni,
        };
    }

    #validarFiltros(filtros) {
        if (!filtros || typeof filtros !== "object" || Array.isArray(filtros)) {
            throw new BadRequestError(Errores.TIPO.OBJETO_INVALIDO);
        }

        const obraSocialId = filtros.obraSocialId;
        const planId = filtros.planId;

        if (typeof obraSocialId !== "string" || !mongoose.isValidObjectId(obraSocialId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }

        if (typeof planId !== "string" || !mongoose.isValidObjectId(planId)) {
            throw new BadRequestError(Errores.TIPO.ID_INVALIDO);
        }

        if (filtros.costoMin !== undefined && Number.isNaN(Number(filtros.costoMin))) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        }

        if (filtros.costoMax !== undefined && Number.isNaN(Number(filtros.costoMax))) {
            throw new BadRequestError(Errores.TIPO.COSTO_INVALIDO);
        }

        if (
            filtros.costoMin !== undefined &&
            filtros.costoMax !== undefined &&
            Number(filtros.costoMin) > Number(filtros.costoMax)
        ) {
            throw new BadRequestError(Errores.TIPO.RANGO_COSTO_INVALIDO);
        }

        if (filtros.costoMin !== undefined) {
            filtros.costoMin = Number(filtros.costoMin);
        }

        if (filtros.costoMax !== undefined) {
            filtros.costoMax = Number(filtros.costoMax);
        }
    }
}

export const turnoService = new TurnoService();

