import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { RolUsuario, ROLES_VALIDOS } from "../domain/enums/RolUsuario.js";
import { Errores } from "../domain/enums/Messages.js";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/AppError.js";
import { UsuarioRepository } from "../repository/usuario.repository.js";
import pacienteService from "./paciente.service.js";
import { MedicoService } from "./medico.service.js";

const JWT_SECRET = process.env.JWT_SECRET || "sweet-medical-dev-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "8h";
const BCRYPT_ROUNDS = 10;

export class AuthService {
  constructor({
    usuarioRepository = new UsuarioRepository(),
    pacienteServiceDependency = pacienteService,
    medicoService = new MedicoService(),
  } = {}) {
    this.usuarioRepository = usuarioRepository;
    this.pacienteService = pacienteServiceDependency;
    this.medicoService = medicoService;
  }

  async login(payload = {}) {
    const nombreUsuario = this.#normalizarNombreUsuario(payload.nombreUsuario ?? payload.usuario);
    const password = this.#normalizarPasswordLogin(payload.password);

    const usuario = await this.usuarioRepository.findByNombreUsuario(nombreUsuario);
    if (!usuario) {
      throw new UnauthorizedError(Errores.AUTH.CREDENCIALES_INVALIDAS);
    }

    const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordValida) {
      throw new UnauthorizedError(Errores.AUTH.CREDENCIALES_INVALIDAS);
    }

    return this.#responderSesion(usuario);
  }

  async registrarPaciente(payload = {}) {
    const nombreUsuario = this.#normalizarNombreUsuario(payload.nombreUsuario ?? payload.usuario);
    const password = this.#normalizarPassword(payload.password);

    await this.#asegurarUsuarioDisponible(nombreUsuario);

    const paciente = await this.pacienteService.crearPaciente({
      usuario: nombreUsuario,
      dni: payload.dni,
      nombre: payload.nombre,
      obraSocialId: payload.obraSocialId,
      planId: payload.planId,
    });

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const usuario = await this.usuarioRepository.save({
      nombreUsuario,
      passwordHash,
      roles: [RolUsuario.PACIENTE],
      pacienteId: paciente.id,
      medicoId: null,
    });

    return this.#responderSesion(usuario);
  }

  async crearMedico(payload = {}) {
    const nombreUsuario = this.#normalizarNombreUsuario(payload.nombreUsuario ?? payload.usuario);
    const password = this.#normalizarPassword(payload.password);
    const matricula = this.#normalizarTexto(payload.matricula, "matricula");
    const nombre = this.#normalizarTexto(payload.nombre, "nombre");

    await this.#asegurarUsuarioDisponible(nombreUsuario);

    const medico = await this.medicoService.crearMedico({
      usuario: nombreUsuario,
      matricula,
      nombre,
      especialidades: payload.especialidades ?? [],
      practicas: payload.practicas ?? [],
      sedes: payload.sedes ?? [],
    });

    const medicoId = String(medico._id ?? medico.id);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const usuario = await this.usuarioRepository.save({
      nombreUsuario,
      passwordHash,
      roles: [RolUsuario.MEDICO],
      pacienteId: null,
      medicoId,
    });

    return {
      usuario: this.#serializarUsuario(usuario),
      medico,
    };
  }

  async obtenerSesion(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) {
      throw new UnauthorizedError(Errores.AUTH.TOKEN_INVALIDO);
    }

    const usuario = await this.usuarioRepository.findById(usuarioId);
    if (!usuario) {
      throw new UnauthorizedError(Errores.AUTH.TOKEN_INVALIDO);
    }

    return this.#serializarUsuario(usuario);
  }

  async reiniciarPassword({ medicoId = null, pacienteId = null, password } = {}) {
    const passwordNormalizada = this.#normalizarPassword(password);
    const passwordHash = await bcrypt.hash(passwordNormalizada, BCRYPT_ROUNDS);
    const usuario = await this.#buscarUsuarioPorPerfil({ medicoId, pacienteId });

    if (usuario) {
      await this.usuarioRepository.updateById(usuario._id, { passwordHash });
    } else {
      await this.#crearUsuarioPorPerfil({ medicoId, pacienteId, passwordHash });
    }

    return { message: "Contraseña actualizada correctamente" };
  }

  async sincronizarNombreUsuarioPerfil({ medicoId = null, pacienteId = null, nombreUsuario } = {}) {
    const normalizado = this.#normalizarNombreUsuario(nombreUsuario);
    const usuario = await this.#obtenerUsuarioPorPerfil({ medicoId, pacienteId });

    if (usuario.nombreUsuario === normalizado) {
      return;
    }

    await this.#asegurarUsuarioDisponible(normalizado, usuario._id);
    await this.usuarioRepository.updateById(usuario._id, { nombreUsuario: normalizado });
  }

  async eliminarUsuarioPorPerfil({ medicoId = null, pacienteId = null } = {}) {
    if (medicoId) {
      await this.usuarioRepository.deleteByMedicoId(medicoId);
      return;
    }

    if (pacienteId) {
      await this.usuarioRepository.deleteByPacienteId(pacienteId);
    }
  }

  async #obtenerUsuarioPorPerfil({ medicoId, pacienteId }) {
    const usuario = await this.#buscarUsuarioPorPerfil({ medicoId, pacienteId });

    if (!usuario) {
      throw new NotFoundError(Errores.AUTH.CUENTA_NO_ENCONTRADA);
    }

    return usuario;
  }

  async #buscarUsuarioPorPerfil({ medicoId, pacienteId }) {
    if (medicoId) {
      return this.usuarioRepository.findByMedicoId(medicoId);
    }

    if (pacienteId) {
      return this.usuarioRepository.findByPacienteId(pacienteId);
    }

    throw new BadRequestError("Debe indicar medicoId o pacienteId");
  }

  async #crearUsuarioPorPerfil({ medicoId, pacienteId, passwordHash }) {
    if (medicoId) {
      const medico = await this.medicoService.obtenerMedicoPorId(medicoId);
      const nombreUsuario = this.#normalizarNombreUsuario(medico.usuario);

      await this.#asegurarUsuarioDisponible(nombreUsuario);

      return this.usuarioRepository.save({
        nombreUsuario,
        passwordHash,
        roles: [RolUsuario.MEDICO],
        pacienteId: null,
        medicoId: String(medico._id ?? medico.id ?? medicoId),
      });
    }

    if (pacienteId) {
      const paciente = await this.pacienteService.obtenerPacientePorId(pacienteId);
      const nombreUsuario = this.#normalizarNombreUsuario(paciente.usuario);

      await this.#asegurarUsuarioDisponible(nombreUsuario);

      return this.usuarioRepository.save({
        nombreUsuario,
        passwordHash,
        roles: [RolUsuario.PACIENTE],
        pacienteId: paciente.id,
        medicoId: null,
      });
    }

    throw new BadRequestError("Debe indicar medicoId o pacienteId");
  }

  verificarToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      throw new UnauthorizedError(Errores.AUTH.TOKEN_INVALIDO);
    }
  }

  asegurarRol(usuario, rolesPermitidos = []) {
    const roles = usuario?.roles ?? [];
    const autorizado = rolesPermitidos.some((rol) => roles.includes(rol));

    if (!autorizado) {
      throw new ForbiddenError(Errores.AUTH.ROL_NO_AUTORIZADO);
    }
  }

  asegurarAccesoMedico(usuario) {
    this.asegurarRol(usuario, [RolUsuario.MEDICO, RolUsuario.SUPERADMIN]);

    if (usuario.roles.includes(RolUsuario.MEDICO) && !usuario.medicoId) {
      throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
    }
  }

  asegurarAccesoPaciente(usuario) {
    this.asegurarRol(usuario, [RolUsuario.PACIENTE, RolUsuario.SUPERADMIN]);

    if (usuario.roles.includes(RolUsuario.PACIENTE) && !usuario.pacienteId) {
      throw new ForbiddenError(Errores.AUTH.PERFIL_NO_ENCONTRADO);
    }
  }

  #responderSesion(usuario) {
    const serializado = this.#serializarUsuario(usuario);

    return {
      token: jwt.sign(
        {
          sub: serializado.id,
          nombreUsuario: serializado.nombreUsuario,
          roles: serializado.roles,
          pacienteId: serializado.pacienteId,
          medicoId: serializado.medicoId,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN },
      ),
      usuario: serializado,
    };
  }

  #serializarUsuario(usuario) {
    return {
      id: String(usuario._id),
      nombreUsuario: usuario.nombreUsuario,
      roles: usuario.roles ?? [],
      pacienteId: usuario.pacienteId ? String(usuario.pacienteId) : null,
      medicoId: usuario.medicoId ? String(usuario.medicoId) : null,
    };
  }

  async #asegurarUsuarioDisponible(nombreUsuario, exceptoUsuarioId = null) {
    const existente = await this.usuarioRepository.findByNombreUsuario(nombreUsuario);
    if (existente && String(existente._id) !== String(exceptoUsuarioId ?? "")) {
      throw new ConflictError(Errores.AUTH.USUARIO_EXISTENTE);
    }
  }

  #normalizarNombreUsuario(valor) {
    if (typeof valor !== "string" || valor.trim() === "") {
      throw new BadRequestError(Errores.AUTH.USUARIO_REQUERIDO);
    }

    return valor.trim().toLowerCase();
  }

  #normalizarPassword(valor) {
    if (typeof valor !== "string" || valor.length < 6) {
      throw new BadRequestError(Errores.AUTH.PASSWORD_REQUERIDA);
    }

    return valor;
  }

  #normalizarPasswordLogin(valor) {
    if (typeof valor !== "string" || valor.length === 0) {
      throw new BadRequestError(Errores.AUTH.PASSWORD_REQUERIDA);
    }

    return valor;
  }

  #normalizarTexto(valor, campo) {
    if (typeof valor !== "string" || valor.trim() === "") {
      throw new BadRequestError(Errores.TIPO.STRING_INVALIDO(campo));
    }

    return valor.trim();
  }

  normalizarRoles(roles) {
    if (!Array.isArray(roles) || roles.length === 0) {
      throw new BadRequestError(Errores.AUTH.ROL_INVALIDO);
    }

    const normalizados = roles.map((rol) => String(rol).trim().toLowerCase());
    const invalidos = normalizados.filter((rol) => !ROLES_VALIDOS.includes(rol));

    if (invalidos.length > 0) {
      throw new BadRequestError(Errores.AUTH.ROL_INVALIDO);
    }

    return [...new Set(normalizados)];
  }
}

export const authService = new AuthService();
export default authService;
