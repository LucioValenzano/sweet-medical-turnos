export const Messages = ({
  TURNO: {
    RESERVADO: "El turno fue reservado", 
    CANCELADO: "El turno fue cancelado",
    CONFIRMADO: "El turno fue confirmado",
  }
});

export const Errores = ({
  TURNO: {
    NO_DISPONIBLE: "El turno no está disponible", 
    NO_CANCELABLE: "No se puede cancelar un turno no reservado o no confirmado",
    NO_CONFIRMABLE: "Solo se puede confirmar un turno reservado.",
    MISMO_ESTADO: "El turno ya se encuentra en el estado solicitado",
    NO_MODIFICABLE: "No se puede modificar un turno que ya fue realizado",
    ANTICIPACION_INSUFICIENTE: "Solo se puede cancelar un turno con al menos 1 hora de anticipacion.",
    YA_PASADO: "No se puede reservar un turno cuya fecha y hora ya pasaron.",
    NO_REALIZABLE: "Solo se puede marcar como realizado un turno confirmado.",
    MEDICO_NO_AUTORIZADO: "El turno no pertenece al médico indicado.",
    PACIENTE_NO_AUTORIZADO: "Solo el paciente que reservó el turno puede cancelarlo.",
    CANCELACION_ACTOR_INVALIDO: "Debe indicar exclusivamente pacienteId o medicoId.",
  },
  SERVICIO: {
    FILTRO_INVALIDO: "Debe indicar exclusivamente una especialidad o una práctica.",
    NO_INDICADO: "Debe indicar el nombre de la especialidad o de la práctica.",
  },
  MEDICO: {
    NO_ENCONTRADO: "El médico buscado no fue encontrado.",
    ID_INVALIDO: "El identificador del médico no es válido.",
    NO_DISPONIBLE: "El médico no está disponible en ese horario",
    CAMPO_REQUERIDO: "Los campos Usuario, Matrícula y Nombre son requeridos."
  },
  AGENDA: {
    MEDICO_NO_HABILITADO: "El médico no está habilitado para ese servicio",
  },
  TIPO: {
    OBJETO_INVALIDO: "El objeto dado no es una instancia válida.",
    FORMATO_INVALIDO: "El formato del dato es inválido.",
    HORARIO_INVALIDO: "El horario dado no es válido.",
    PAGINA_INVALIDA: "numeroPagina debe ser un entero mayor o igual a 1",
    LIMITE_INVALIDO: "limitePorPagina debe ser un entero mayor o igual a 1",
    LIMITE_EXCEDIDO: "limitePorPagina demasiado grande",
    ID_INVALIDO: "El identificador dado es inválido.",
    COSTO_INVALIDO: "El costo dado es inválido.",
    RANGO_COSTO_INVALIDO: "costoMin no puede ser mayor que costoMax",
    FECHA_INVALIDA: "La fecha dada es inválida.",
    RANGO_FECHA_INVALIDO: "fechaHoraDesde no puede ser mayor que fechaHoraHasta",
    ORDEN_INVALIDO: "El criterio de ordenamiento es inválido.",
    DIRECCION_INVALIDA: "La dirección de ordenamiento es inválida.",
    STRING_INVALIDO: (campo) => `${campo} inválido`,
    ENTERO_POSITIVO: (campo) => `${campo} debe ser un entero positivo`
  },
  ELEMENTO: {
    NO_ENCONTRADO: "El elemento buscado no fue encontrado.",
    ENCONTRADO: "El elemento ya existe.",
    EN_USO: "No se puede eliminar porque tiene registros asociados.",
    CAMPOS_REQUERIDOS: "Faltan campos obligatorios."
  },
  DISPONIBILIDAD: {
    CAMPO_REQUERIDO: "Los campos Dia de Semana, Hora Desde, Hora Hasta y Sede son requeridos.",
    ENCONTRADO: "El medico ya tiene definida esa disponibilidad.",
    SOLAPAMIENTO: "La nueva disponibilidad solapa con una disponibilidad ya existente.",
    DIA_INVALIDO: "El día de la semana dado no es válido."
  },
  SEDE: { 
    ENCONTRADO: "El medico ya tiene asignada esa sede."
  },
  PRACTICA: {
    ENCONTRADO: "El medico ya tiene asignada esa práctica."
  },
  ESPECIALIDAD: {
    ENCONTRADO: "El medico ya tiene asignada esa especialidad."
  },
  NOTIFICACION: {
    NO_ENCONTRADA: "La notificación no fue encontrada"
  },
  PACIENTE: {
    DNI_INVALIDO: "El DNI solo puede contener números.",
  },
  AUTH: {
    CREDENCIALES_INVALIDAS: "Usuario o contraseña incorrectos",
    TOKEN_INVALIDO: "Token inválido o expirado",
    ROL_NO_AUTORIZADO: "No tenés permisos para acceder a este recurso",
    USUARIO_EXISTENTE: "El nombre de usuario ya está en uso",
    PASSWORD_REQUERIDA: "La contraseña es obligatoria",
    USUARIO_REQUERIDO: "El nombre de usuario es obligatorio",
    ROL_INVALIDO: "El rol indicado no es válido",
    PERFIL_NO_ENCONTRADO: "No se encontró el perfil asociado al usuario",
    CUENTA_NO_ENCONTRADA: "No se encontró una cuenta de acceso para este perfil",
  }
});
