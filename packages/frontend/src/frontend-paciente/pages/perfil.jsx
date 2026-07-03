import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/layoutPaciente";
import Loader from "../components/Loader";
import { pacienteService } from "../services/pacienteService";
import "../styles/pages/paciente.css";

export default function PerfilPaciente() {
  const navigate = useNavigate();
  const location = useLocation();
  const [paciente, setPaciente] = useState(null);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      setLoading(true);
      setError("");

      try {
        const [perfil, cobertura] = await Promise.all([
          pacienteService.obtenerPerfil(),
          pacienteService.obtenerCobertura(),
        ]);

        setPaciente({
          ...perfil,
          obraSocialId: perfil.obraSocial?.id ?? "",
          planId: perfil.plan?.id ?? "",
        });
        setObrasSociales(cobertura.obrasSociales);
        setPlanes(cobertura.planes);
      } catch (loadError) {
        setError(loadError.message || "No se pudieron cargar los datos del paciente.");
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

  const planesDisponibles = useMemo(
    () => planes.filter((plan) => plan.obraSocialId === paciente?.obraSocialId),
    [paciente?.obraSocialId, planes],
  );

  const faltaCobertura = !paciente?.obraSocialId || !paciente?.planId;
  const mostrarAvisoCobertura = faltaCobertura || location.state?.configurarCobertura;

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === "dni" ? value.replace(/\D/g, "") : value;
    setFeedback("");
    setError("");
    setPaciente((actual) => ({
      ...actual,
      [name]: nextValue,
      ...(name === "obraSocialId" ? { planId: "" } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");

    try {
      const actualizado = await pacienteService.actualizarPerfil({
        nombre: paciente.nombre,
        dni: paciente.dni,
        obraSocialId: paciente.obraSocialId,
        planId: paciente.planId,
      });

      setPaciente({
        ...actualizado,
        obraSocialId: actualizado.obraSocial?.id ?? "",
        planId: actualizado.plan?.id ?? "",
      });
      setFeedback("Datos personales actualizados correctamente.");
    } catch (saveError) {
      setError(saveError.message || "No se pudieron guardar los cambios.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !paciente) {
    return (
      <Layout>
        <div className="paciente-page">
          {error ? (
            <div className="paciente-feedback paciente-feedback--error" role="alert">
              {error}
            </div>
          ) : (
            <Loader text="Cargando datos del paciente..." />
          )}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="paciente-page">
        <header className="paciente-page-header">
          <div>
            <h1 className="paciente-page-title">Datos personales</h1>
            <p className="paciente-page-subtitle">
              Configurá tu información básica y la cobertura usada para buscar turnos.
            </p>
          </div>
        </header>

        {mostrarAvisoCobertura ? (
          <div className="paciente-feedback paciente-feedback--error" role="alert">
            {faltaCobertura
              ? "Seleccioná tu obra social y plan para poder buscar y reservar turnos."
              : "Guardá tu cobertura para continuar con la reserva de turnos."}
          </div>
        ) : null}

        {feedback ? (
          <div className="paciente-feedback paciente-feedback--success" role="status">
            {feedback}
          </div>
        ) : null}
        {error ? (
          <div className="paciente-feedback paciente-feedback--error" role="alert">
            {error}
          </div>
        ) : null}

        <form className="paciente-card" onSubmit={handleSubmit}>
          <div className="paciente-grid paciente-grid--two">
            <div className="paciente-field">
              <label htmlFor="paciente-dni">DNI</label>
              <input
                id="paciente-dni"
                name="dni"
                value={paciente.dni}
                onChange={handleChange}
                inputMode="numeric"
                pattern="\d+"
                title="Solo números"
                required
              />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-nombre">Nombre completo</label>
              <input
                id="paciente-nombre"
                name="nombre"
                value={paciente.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-usuario">Usuario</label>
              <input id="paciente-usuario" name="usuario" value={paciente.usuario} readOnly />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-obra-social">Obra social</label>
              <select
                id="paciente-obra-social"
                name="obraSocialId"
                value={paciente.obraSocialId}
                onChange={handleChange}
                required
              >
                <option value="">Seleccionar</option>
                {obrasSociales.map((obraSocial) => (
                  <option key={obraSocial.id} value={obraSocial.id}>
                    {obraSocial.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-plan">Plan</label>
              <select
                id="paciente-plan"
                name="planId"
                value={paciente.planId}
                onChange={handleChange}
                required
              >
                <option value="">Seleccionar</option>
                {planesDisponibles.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="paciente-actions">
            <button className="paciente-button paciente-button--primary" type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
            <button
              className="paciente-button"
              type="button"
              onClick={() => navigate("/paciente/busqueda")}
              disabled={faltaCobertura}
              aria-label="Volver a buscar turnos"
            >
              Volver a buscar turnos
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
