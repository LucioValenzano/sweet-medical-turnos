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
    NO_MODIFICABLE: "No se puede modificar un turno que ya fue realizado",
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
    STRING_INVALIDO: (campo) => `${campo} inválido`
  },
  ELEMENTO: {
    NO_ENCONTRADO: "El elemento buscado no fue encontrado.",
    ENCONTRADO: "El elemento ya existe.",
    CAMPOS_REQUERIDOS: "Faltan campos obligatorios."
  }
});