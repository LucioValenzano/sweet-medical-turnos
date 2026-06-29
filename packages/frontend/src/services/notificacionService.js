import { apiRequest } from "./api";
import { authService } from "./authService";

function obtenerUserId() {
  const usuario = authService.getUsuario();

  if (!usuario?.nombreUsuario) {
    throw new Error("No hay un usuario autenticado.");
  }

  return usuario.nombreUsuario;
}

function mapearNotificacion(notificacion, estado) {
  const fecha = notificacion.fechaHoraCreacion
    ? new Date(notificacion.fechaHoraCreacion).toLocaleDateString("es-AR")
    : "-";

  return {
    id: notificacion.id,
    fecha,
    detalle: notificacion.mensaje,
    estado,
    leida: notificacion.leida ?? estado === "Leida",
  };
}

export const notificacionService = {
  async contarSinLeer() {
    const userId = obtenerUserId();
    const response = await apiRequest(`/notificaciones/${userId}/notificacionesSinLeer`);
    const data = response?.data ?? response ?? [];

    return Array.isArray(data) ? data.length : 0;
  },

  async listarTodas() {
    const userId = obtenerUserId();
    const [sinLeerResponse, leidasResponse] = await Promise.all([
      apiRequest(`/notificaciones/${userId}/notificacionesSinLeer`),
      apiRequest(`/notificaciones/${userId}/notificacionesLeidas`),
    ]);

    const sinLeer = (sinLeerResponse?.data ?? sinLeerResponse ?? []).map((item) =>
      mapearNotificacion(item, "Sin leer"),
    );
    const leidas = (leidasResponse?.data ?? leidasResponse ?? []).map((item) =>
      mapearNotificacion(item, "Leida"),
    );

    return [...sinLeer, ...leidas];
  },

  async marcarComoLeida(notificationId) {
    const userId = obtenerUserId();

    await apiRequest(`/notificaciones/${userId}/${notificationId}/leida`, {
      method: "PATCH",
    });
  },
};

export const notificacionesTableService = {
  obtener: () => notificacionService.listarTodas(),
};
