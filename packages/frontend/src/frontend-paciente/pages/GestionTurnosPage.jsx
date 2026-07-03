import { useEffect, useMemo, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import ConfirmacionCancelacion from "../components/ConfirmacionCancelacion";
import ListaTurnos from "../components/ListaTurnos";
import Loader from "../components/Loader";
import Layout from "../components/layoutPaciente";
import {
  cancelarTurnoPaciente,
  obtenerTurnosPaciente,
} from "../services/turnosPacienteService";
import "../styles/gestionTurnos.css";
import "../styles/pages/paciente.css";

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
      setError(cancelError.message || "No se pudo cancelar el turno seleccionado.");
    } finally {
      setTurnoCancelandoId("");
    }
  }

  return (
    <Layout>
      <AlertNotification
        type={error ? "error" : feedback ? "success" : "success"}
        message={error && turnos.length === 0 ? "" : error || feedback}
      />
      <div className="paciente-page">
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

          {cargando ? (
            <Loader />
          ) : error && turnos.length === 0 ? (
            <div className="error-panel">
              <p>{error}</p>
              <button className="button button--primary" type="button" onClick={cargarTurnos} aria-label="Reintentar carga de turnos">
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

      <ConfirmacionCancelacion
        turno={turnoAConfirmar}
        onCerrar={() => setTurnoAConfirmar(null)}
        onConfirmar={confirmarCancelacion}
        procesando={Boolean(turnoCancelandoId)}
      />
    </Layout>
  );
}

export default GestionTurnosPage;
