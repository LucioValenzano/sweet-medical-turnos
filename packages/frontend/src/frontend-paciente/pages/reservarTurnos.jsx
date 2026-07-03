import { useEffect, useMemo, useState } from "react";
import Layout from "../components/layout";
import Loader from "../components/Loader";
import { formatearFechaTurno } from "../utils/turnosFormatters";
import { pacienteService } from "../services/pacienteService";
import "../styles/pages/paciente.css";

const filtrosIniciales = {
  profesional: "",
  especialidad: "",
  sede: "",
};

function formatearCosto(costo) {
  if (costo === 0) {
    return "$0";
  }

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(costo);
}

export default function ReservarTurnos() {
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [turnos, setTurnos] = useState([]);
  const [preseleccion, setPreseleccion] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function cargarTurnosIniciales() {
      setLoading(true);
      setFeedback("");
      const resultados = await pacienteService.buscarTurnosDisponibles(filtrosIniciales);
      setTurnos(resultados);
      setLoading(false);
    }

    cargarTurnosIniciales();
  }, []);

  async function buscarTurnos(event) {
    event?.preventDefault();
    setLoading(true);
    setFeedback("");
    const resultados = await pacienteService.buscarTurnosDisponibles(filtros);
    setTurnos(resultados);
    setLoading(false);
  }

  function handleFiltroChange(event) {
    const { name, value } = event.target;
    setFiltros((actual) => ({ ...actual, [name]: value }));
  }

  function agregarTurno(turno) {
    if (preseleccion.some((item) => item.id === turno.id)) {
      return;
    }

    setPreseleccion((actual) => [...actual, turno]);
    setFeedback("Turno agregado a la preseleccion.");
  }

  function quitarTurno(turnoId) {
    setPreseleccion((actual) => actual.filter((turno) => turno.id !== turnoId));
    setFeedback("Turno eliminado de la preseleccion.");
  }

  const total = useMemo(
    () => preseleccion.reduce((acumulado, turno) => acumulado + turno.costo, 0),
    [preseleccion],
  );

  return (
    <Layout>
      <div className="paciente-page">
        <header className="paciente-page-header">
          <div>
            <h1 className="paciente-page-title">Reservar turnos</h1>
            <p className="paciente-page-subtitle">
              Busca turnos disponibles, revisa cobertura y preselecciona opciones antes de reservar.
            </p>
          </div>
        </header>

        {feedback ? (
          <div className="paciente-feedback paciente-feedback--success" role="status">
            {feedback}
          </div>
        ) : null}

        <div className="paciente-grid paciente-grid--two">
          <section className="paciente-card" aria-labelledby="buscar-turnos-title">
            <h2 className="paciente-section-title" id="buscar-turnos-title">
              Busqueda de turnos
            </h2>

            <form onSubmit={buscarTurnos}>
              <div className="paciente-grid paciente-grid--three">
                <div className="paciente-field">
                  <label htmlFor="filtro-profesional">Profesional</label>
                  <input
                    id="filtro-profesional"
                    name="profesional"
                    value={filtros.profesional}
                    onChange={handleFiltroChange}
                    placeholder="Ej: Fernandez"
                  />
                </div>

                <div className="paciente-field">
                  <label htmlFor="filtro-especialidad">Especialidad</label>
                  <input
                    id="filtro-especialidad"
                    name="especialidad"
                    value={filtros.especialidad}
                    onChange={handleFiltroChange}
                    placeholder="Ej: Cardiologia"
                  />
                </div>

                <div className="paciente-field">
                  <label htmlFor="filtro-sede">Sede</label>
                  <input
                    id="filtro-sede"
                    name="sede"
                    value={filtros.sede}
                    onChange={handleFiltroChange}
                    placeholder="Ej: Norte"
                  />
                </div>
              </div>

              <div className="paciente-actions">
                <button className="paciente-button paciente-button--secondary" type="button" onClick={() => setFiltros(filtrosIniciales)} aria-label="Limpiar filtros">
                  Limpiar
                </button>
                <button className="paciente-button paciente-button--primary" type="submit" aria-label="Buscar turnos disponibles">
                  Buscar
                </button>
              </div>
            </form>

            {loading ? (
              <Loader text="Buscando turnos disponibles..." />
            ) : turnos.length === 0 ? (
              <p className="paciente-empty">No hay turnos para los filtros seleccionados.</p>
            ) : (
              <div className="paciente-grid">
                {turnos.map((turno) => {
                  const yaSeleccionado = preseleccion.some((item) => item.id === turno.id);
                  const coberturaClass = turno.cobertura.toLowerCase().replace(" ", "-");

                  return (
                    <article className="paciente-turno-card" key={turno.id}>
                      <span className={`paciente-badge paciente-badge--${coberturaClass}`}>
                        {turno.cobertura} - {formatearCosto(turno.costo)}
                      </span>
                      <h3>{turno.profesional}</h3>
                      <p>{turno.especialidad} - {turno.practica}</p>
                      <p>
                        {formatearFechaTurno(turno.fecha)} a las {turno.hora} - {turno.sede}
                      </p>
                      <div className="paciente-actions">
                        <button
                          className="paciente-button paciente-button--primary"
                          type="button"
                          onClick={() => agregarTurno(turno)}
                          disabled={yaSeleccionado}
                          aria-label={yaSeleccionado ? `Turno de ${turno.profesional} ya preseleccionado` : `Preseleccionar turno de ${turno.profesional}`}
                        >
                          {yaSeleccionado ? "Preseleccionado" : "Preseleccionar"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="paciente-card paciente-preseleccion" aria-labelledby="preseleccion-title">
            <h2 className="paciente-section-title" id="preseleccion-title">
              Preseleccion de turnos
            </h2>

            {preseleccion.length === 0 ? (
              <p className="paciente-empty">Todavia no agregaste turnos.</p>
            ) : (
              <div className="paciente-cart-list">
                {preseleccion.map((turno) => (
                  <div className="paciente-cart-item" key={turno.id}>
                    <strong>{turno.profesional}</strong>
                    <span>{formatearFechaTurno(turno.fecha)} - {turno.hora}</span>
                    <span>{formatearCosto(turno.costo)}</span>
                    <button className="paciente-button paciente-button--secondary" type="button" onClick={() => quitarTurno(turno.id)} aria-label={`Quitar turno de ${turno.profesional}`}>
                      Quitar
                    </button>
                  </div>
                ))}
                <strong>Total estimado: {formatearCosto(total)}</strong>
              </div>
            )}
          </aside>
        </div>
      </div>
    </Layout>
  );
}
