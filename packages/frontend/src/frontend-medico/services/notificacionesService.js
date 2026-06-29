import { authService } from "./authService";
import { apiRequest } from "./api";
import { crearNotificacionesService } from "../../services/notificacionesBase";

function obtenerNombreUsuario() {
  const usuario = authService.getUsuario();

  if (!usuario?.nombreUsuario) {
    throw new Error("No hay un usuario autenticado.");
  }

  return usuario.nombreUsuario;
}

export const notificacionesService = crearNotificacionesService({
  apiRequest,
  getUserId: obtenerNombreUsuario,
});
