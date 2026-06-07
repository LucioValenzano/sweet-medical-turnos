import { turnosPacienteMock } from "../mocks/turnosPacienteMock";

const LATENCIA_MOCK_MS = 450;

function esperarMock(resultado) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(resultado), LATENCIA_MOCK_MS);
  });
}

export async function obtenerTurnosPaciente() {
  return esperarMock(turnosPacienteMock.map((turno) => ({ ...turno })));
}

export async function cancelarTurnoPaciente(turnoId) {
  const turno = turnosPacienteMock.find((item) => item.id === turnoId);

  if (!turno || turno.estado !== "futuro") {
    throw new Error("El turno no puede cancelarse desde la interfaz.");
  }

  return esperarMock({
    ...turno,
    estado: "cancelado",
  });
}
