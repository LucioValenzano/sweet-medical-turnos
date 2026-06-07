import {
  obrasSocialesPacienteMock,
  pacienteMock,
  planesPacienteMock,
  turnosDisponiblesPacienteMock,
} from "../mocks/pacienteMock";

const MOCK_DELAY_MS = 350;

function responderMock(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), MOCK_DELAY_MS);
  });
}

export const pacienteService = {
  obtenerPerfil() {
    return responderMock({ ...pacienteMock });
  },

  actualizarPerfil(payload) {
    return responderMock({ ...payload });
  },

  obtenerCobertura() {
    return responderMock({
      obrasSociales: obrasSocialesPacienteMock,
      planes: planesPacienteMock,
    });
  },

  registrarManual(payload) {
    return responderMock({
      id: `paciente-${Date.now()}`,
      ...payload,
    });
  },

  buscarTurnosDisponibles(filtros = {}) {
    const normalizar = (valor) => String(valor || "").toLowerCase();

    const resultados = turnosDisponiblesPacienteMock.filter((turno) => {
      const profesional = normalizar(turno.profesional);
      const especialidad = normalizar(turno.especialidad);
      const sede = normalizar(turno.sede);

      return (
        profesional.includes(normalizar(filtros.profesional)) &&
        especialidad.includes(normalizar(filtros.especialidad)) &&
        sede.includes(normalizar(filtros.sede))
      );
    });

    return responderMock(resultados.map((turno) => ({ ...turno })));
  },
};
