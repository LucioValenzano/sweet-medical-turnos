function formatearFecha(fechaHora) {
  const fecha = new Date(fechaHora);

  if (Number.isNaN(fecha.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(fecha);
}

function ordenarNotificaciones(a, b) {
  if (a.leida !== b.leida) {
    return a.leida ? 1 : -1;
  }

  return new Date(b.fechaHoraCreacion).getTime() - new Date(a.fechaHoraCreacion).getTime();
}

function mapearNotificacion(notificacion) {
  return {
    ...notificacion,
    fecha: formatearFecha(notificacion.fechaHoraCreacion),
    detalle: notificacion.mensaje,
    estado: notificacion.leida ? "Leida" : "Sin leer",
  };
}

export function crearNotificacionesService({ apiRequest, getUserId }) {
  async function obtenerSinLeer() {
    const userId = getUserId();
    const response = await apiRequest(`/notificaciones/${userId}/notificacionesSinLeer`);
    return Array.isArray(response?.data) ? response.data : [];
  }

  async function obtenerLeidas() {
    const userId = getUserId();
    const response = await apiRequest(`/notificaciones/${userId}/notificacionesLeidas`);
    return Array.isArray(response?.data) ? response.data : [];
  }

  return {
    async obtener() {
      const [sinLeer, leidas] = await Promise.all([obtenerSinLeer(), obtenerLeidas()]);

      return [...sinLeer, ...leidas]
        .map(mapearNotificacion)
        .sort(ordenarNotificaciones);
    },

    async contarSinLeer() {
      const sinLeer = await obtenerSinLeer();
      return sinLeer.length;
    },

    async marcarComoLeida(notificationId) {
      const userId = getUserId();
      const response = await apiRequest(`/notificaciones/${userId}/${notificationId}/leida`, {
        method: "PATCH",
      });

      return mapearNotificacion(response?.data);
    },
  };
}
