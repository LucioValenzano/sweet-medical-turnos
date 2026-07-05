import { useEffect, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import Layout from "../components/layout";
import { adminService } from "../services/adminService";
import "../styles/gestion.css";

export default function GeneracionTurnos() {
  const [medicos, setMedicos] = useState([]);
  const [medicoId, setMedicoId] = useState("");
  const [cantidadDias, setCantidadDias] = useState(30);
  const [duracion, setDuracion] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .listarMedicos()
      .then((data) => setMedicos(Array.isArray(data) ? data : []))
      .catch(() => setError("No se pudieron cargar los médicos"));
  }, []);

  async function generarParaMedico(event) {
    event.preventDefault();
    if (!medicoId) {
      setError("Seleccioná un médico");
      return;
    }

    setLoading(true);
    setError("");
    setMensaje("");

    try {
      const resultado = await adminService.generarTurnosDisponibles({
        medicoId,
        cantidadDias: Number(cantidadDias),
        duracion: duracion === "" ? undefined : Number(duracion),
      });
      setMensaje(resultado.message || "Generación iniciada para el médico seleccionado.");
    } catch (submitError) {
      setError(submitError.message || "No se pudo iniciar la generación");
    } finally {
      setLoading(false);
    }
  }

  async function generarParaTodos() {
    if (medicos.length === 0) {
      setError("No hay médicos cargados");
      return;
    }

    const confirmed = window.confirm(
      "¿Iniciar la generación de turnos disponibles para todos los médicos?",
    );
    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError("");
    setMensaje("");

    try {
      await Promise.all(
        medicos.map((medico) =>
          adminService.generarTurnosDisponibles({
            medicoId: medico._id ?? medico.id,
            cantidadDias: Number(cantidadDias),
            duracion: duracion === "" ? undefined : Number(duracion),
          }),
        ),
      );
      setMensaje(`Generación iniciada para ${medicos.length} médicos.`);
    } catch (submitError) {
      setError(submitError.message || "No se pudo iniciar la generación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <AlertNotification
        type={error ? "error" : mensaje ? "success" : "success"}
        message={error || mensaje}
      />
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Generación de turnos</h1>
          <p className="admin-page-subtitle">
            Ejecuta el job del backend para crear turnos disponibles según las
            disponibilidades de cada médico.
          </p>
        </header>

        <div className="admin-panel">
          <form className="admin-form" onSubmit={generarParaMedico}>
            <label className="admin-field">
              <span>Médico</span>
              <select
                id="generacion-turnos-medico"
                value={medicoId}
                onChange={(event) => setMedicoId(event.target.value)}
                disabled={loading}
                aria-label="Seleccionar médico"
              >
                <option value="">Seleccionar médico...</option>
                {medicos.map((medico) => (
                  <option key={medico._id ?? medico.id} value={medico._id ?? medico.id}>
                    {medico.nombre} ({medico.usuario})
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Cantidad de días</span>
              <input
                id="generacion-turnos-cantidad-dias"
                type="number"
                min="1"
                max="365"
                value={cantidadDias}
                onChange={(event) => setCantidadDias(event.target.value)}
                disabled={loading}
                aria-label="Cantidad de días"
              />
            </label>

            <label className="admin-field">
              <span>Duración del turno (minutos)</span>
              <input
                id="generacion-turnos-duracion"
                type="number"
                min="5"
                max="240"
                value={duracion}
                onChange={(event) => setDuracion(event.target.value)}
                disabled={loading}
                aria-label="Duración del turno en minutos"
                placeholder="Automática según médico"
              />
            </label>

            <div className="admin-panel-actions">
              <button type="submit" disabled={loading} aria-busy={loading} aria-label="Generar turnos para un médico">
                {loading ? "Procesando..." : "Generar para médico"}
              </button>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={generarParaTodos}
                disabled={loading}
                aria-label="Generar turnos para todos los médicos"
              >
                Generar para todos
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
