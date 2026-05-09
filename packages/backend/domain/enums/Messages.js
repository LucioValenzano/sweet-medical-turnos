import DisponibilidadHoraria from "../entities/DisponibilidadHoraria";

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
    NO_DISPONIBLE: "El médico no está disponible en ese horario"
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
  DisponibilidadHoraria: {
    CAMPO_REQUERIDO: "Los campos Dia de Semana, Hora Desde y Hora Hasta son requeridos."
  }
});
