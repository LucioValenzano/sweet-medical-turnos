import { useEffect, useMemo, useState } from "react";
import ConfirmacionCancelacion from "../components/ConfirmacionCancelacion";
import FeedbackMessage from "../components/FeedbackMessage";
import ListaTurnos from "../components/ListaTurnos";
import Loader from "../components/Loader";
import PacienteNavigation from "../components/PacienteNavigation";
import {
  cancelarTurnoPaciente,
  obtenerTurnosPaciente,
} from "../services/turnosPacienteService";
import "../styles/gestionTurnos.css";

const estadosTurnos = ["futuro", "pasado", "cancelado"];

function GestionTurnosPage() {
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [turnoAConfirmar, setTurnoAConfirmar] = useState(null);
  const [turnoCancelandoId, setTurnoCancelandoId] = useState("");

  useEffect(() => {
    cargarTurnos();
  }, []);

  async function cargarTurnos() {
    setCargando(true);
    setError("");

    try {
      const turnosPaciente = await obtenerTurnosPaciente();
      setTurnos(turnosPaciente);
    } catch (loadError) {
      setError("No pudimos cargar tus turnos. Intenta nuevamente.");
    } finally {
      setCargando(false);
    }
  }

  const turnosPorEstado = useMemo(
    () =>
      estadosTurnos.reduce((acumulador, estado) => {
        acumulador[estado] = turnos.filter((turno) => turno.estado === estado);
        return acumulador;
      }, {}),
    [turnos],
  );

  function solicitarCancelacion(turnoId) {
    const turno = turnos.find((item) => item.id === turnoId);
    setFeedback("");
    setError("");
    setTurnoAConfirmar(turno || null);
  }

  async function confirmarCancelacion() {
    if (!turnoAConfirmar) {
      return;
    }

    setTurnoCancelandoId(turnoAConfirmar.id);
    setError("");
    setFeedback("");

    try {
      const turnoCancelado = await cancelarTurnoPaciente(turnoAConfirmar.id);

      setTurnos((turnosActuales) =>
        turnosActuales.map((turno) =>
          turno.id === turnoCancelado.id ? turnoCancelado : turno,
        ),
      );
      setFeedback("El turno fue cancelado correctamente.");
      setTurnoAConfirmar(null);
    } catch (cancelError) {
      setError("No se pudo cancelar el turno seleccionado.");
    } finally {
      setTurnoCancelandoId("");
    }
  }

  return (
    <main className="paciente-page">
      <section className="paciente-layout" aria-labelledby="page-title">
        <aside className="paciente-sidebar" aria-label="Menu del paciente">
          <div className="paciente-brand">
            <span className="paciente-brand__mark" aria-hidden="true">
              +
            </span>
            <div>
              <p>Modulo paciente</p>
              <strong>Gestion de turnos</strong>
            </div>
          </div>
          <PacienteNavigation activeSection="turnos" />
        </aside>

        <div className="paciente-content">
          <header className="page-header" id="mis-turnos">
            <p className="page-header__eyebrow">Turnos medicos</p>
            <div>
              <h1 id="page-title">Visualizar / Gestionar turnos</h1>
              <p>
                Consulta tus proximas atenciones, revisa el historial y cancela
                turnos futuros cuando sea necesario.
              </p>
            </div>
          </header>

          <div className="turnos-summary" aria-label="Resumen de turnos">
            <div>
              <span>{turnosPorEstado.futuro?.length || 0}</span>
              <p>Futuros</p>
            </div>
            <div>
              <span>{turnosPorEstado.pasado?.length || 0}</span>
              <p>Pasados</p>
            </div>
            <div>
              <span>{turnosPorEstado.cancelado?.length || 0}</span>
              <p>Cancelados</p>
            </div>
          </div>

          <FeedbackMessage type="success">{feedback}</FeedbackMessage>
          <FeedbackMessage type="error">{error}</FeedbackMessage>

          {cargando ? (
            <Loader />
          ) : error && turnos.length === 0 ? (
            <div className="error-panel">
              <p>{error}</p>
              <button className="button button--primary" type="button" onClick={cargarTurnos}>
                Reintentar
              </button>
            </div>
          ) : (
            <div className="turnos-board">
              {estadosTurnos.map((estado) => (
                <ListaTurnos
                  key={estado}
                  estado={estado}
                  turnos={turnosPorEstado[estado] || []}
                  onCancelarTurno={solicitarCancelacion}
                  turnoCancelandoId={turnoCancelandoId}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ConfirmacionCancelacion
        turno={turnoAConfirmar}
        onCerrar={() => setTurnoAConfirmar(null)}
        onConfirmar={confirmarCancelacion}
        procesando={Boolean(turnoCancelandoId)}
      />
    </main>
  );
}

export default GestionTurnosPage;
