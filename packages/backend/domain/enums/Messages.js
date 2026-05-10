export const Messages = ({
  TURNO: {
    RERSERVADO: "El turno fue reservado", 
    CANCELADO: "El turno fue cancelado",
    CONFIRMADO: "El turno fue confirmado",
  }
});

export const Errores = ({
  TURNO: {
    NO_DISPONIBLE: "El turno no está disponible", 
    NO_CANCELABLE: "No se puede cancelar un turno no reservado o no confirmado",
    MISMO_ESTADO: "El turno ya se encuentra en el estado solicitado",
  },
  MEDICO: {
    NO_ENCONTRADO: "El médico buscado no fue encontrado.",
    NO_DISPONIBLE: "El médico no está disponible en ese horario",
    CAMPO_REQUERIDO: "Los campos Usuario, Matrícula y Nombre son requeridos."
  }, 
  AGENDA: {
    MEDICO_NO_HABILITADO: "El médico no está habilitado para ese servicio",
  },
  TIPO: {
    OBJETO_INVALIDO: "El objeto dado no es una instancia válida.",
    FORMATO_INVALIDO: "El formato del dato es inválido.",
    HORARIO_INVALIDO: "El horario dado no es válido."
  },
  ELEMENTO: {
    NO_ENCONTRADO: "El elemento buscado no fue encontrado.",
    ENCONTRADO: "El elemento ya existe."
  },
  DISPONIBILIDAD: {
    CAMPO_REQUERIDO: "Los campos Dia de Semana, Hora Desde y Hora Hasta son requeridos.",
    ENCONTRADO: "El medico ya tiene definida esa disponibilidad.",
    HORARIO_INVALIDO: "La hora desde debe ser menor a la hora hasta.",
    SOLAPAMIENTO: "La nueva disponibilidad solapa con una disponibilidad ya existente."
  },
  SEDE: { 
    ENCONTRADO: "El medico ya tiene asignada esa sede."
  },
  PRACTICA: {
    ENCONTRADO: "El medico ya tiene asignada esa práctica."
  },
  ESPECIALIDAD: {
    ENCONTRADO: "El medico ya tiene asignada esa especialidad."
  }
});
