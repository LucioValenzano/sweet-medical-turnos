import { authService } from "./authService";
import { apiRequest } from "./api";
import { crearNotificacionesService } from "../../services/notificacionesBase";

export const notificacionesService = crearNotificacionesService({
  apiRequest,
  getUserId: () => authService.getPacienteId(),
});
