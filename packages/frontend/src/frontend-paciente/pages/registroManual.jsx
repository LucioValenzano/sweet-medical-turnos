import { useEffect, useMemo, useState } from "react";
import Layout from "../components/layout";
import Loader from "../components/Loader";
import { pacienteService } from "../services/pacienteService";
import "../styles/pages/paciente.css";

const estadoInicial = {
  dni: "",
  nombre: "",
  obraSocialId: "",
  planId: "",
};

export default function RegistroManualPaciente() {
  const [formulario, setFormulario] = useState(estadoInicial);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarCobertura() {
      const cobertura = await pacienteService.obtenerCobertura();
      setObrasSociales(cobertura.obrasSociales);
      setPlanes(cobertura.planes);
      setLoading(false);
    }

    cargarCobertura();
  }, []);

  const planesDisponibles = useMemo(
    () => planes.filter((plan) => plan.obraSocialId === formulario.obraSocialId),
    [formulario.obraSocialId, planes],
  );

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === "dni" ? value.replace(/\D/g, "") : value;
    setFeedback("");
    setError("");
    setFormulario((actual) => ({
      ...actual,
      [name]: nextValue,
      ...(name === "obraSocialId" ? { planId: "" } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formulario.dni.trim() || !formulario.nombre.trim() || !formulario.obraSocialId) {
      setError("Completa DNI, nombre y obra social.");
      return;
    }

    setSaving(true);
    const obraSocial = obrasSociales.find((item) => item.id === formulario.obraSocialId);
    const plan = planes.find((item) => item.id === formulario.planId);

    await pacienteService.registrarManual({
      dni: formulario.dni.trim(),
      nombre: formulario.nombre.trim(),
      obraSocial: obraSocial?.nombre || "",
      plan: plan?.nombre || "",
    });

    setFormulario(estadoInicial);
    setFeedback("Paciente registrado en modo demostracion.");
    setSaving(false);
  }

  return (
    <Layout>
      <div className="paciente-page">
        <header className="paciente-page-header">
          <div>
            <h1 className="paciente-page-title">Registro manual de paciente</h1>
            <p className="paciente-page-subtitle">
              Carga manualmente los datos minimos de un paciente para operar la demo.
            </p>
          </div>
        </header>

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
          {loading ? (
            <Loader text="Cargando cobertura..." />
          ) : (
            <>
              <div className="paciente-grid paciente-grid--two">
                <div className="paciente-field">
                  <label htmlFor="registro-dni">DNI</label>
                  <input
                    id="registro-dni"
                    name="dni"
                    value={formulario.dni}
                    onChange={handleChange}
                    inputMode="numeric"
                    pattern="\d+"
                    title="Solo números"
                    required
                  />
                </div>

                <div className="paciente-field">
                  <label htmlFor="registro-nombre">Nombre</label>
                  <input id="registro-nombre" name="nombre" value={formulario.nombre} onChange={handleChange} />
                </div>

                <div className="paciente-field">
                  <label htmlFor="registro-obra-social">Obra social</label>
                  <select id="registro-obra-social" name="obraSocialId" value={formulario.obraSocialId} onChange={handleChange}>
                    <option value="">Seleccionar</option>
                    {obrasSociales.map((obraSocial) => (
                      <option key={obraSocial.id} value={obraSocial.id}>
                        {obraSocial.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="paciente-field">
                  <label htmlFor="registro-plan">Plan opcional</label>
                  <select id="registro-plan" name="planId" value={formulario.planId} onChange={handleChange} disabled={!formulario.obraSocialId}>
                    <option value="">Sin plan</option>
                    {planesDisponibles.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="paciente-actions">
                <button className="paciente-button paciente-button--primary" type="submit" disabled={saving} aria-busy={saving} aria-label="Registrar paciente">
                  {saving ? "Registrando..." : "Registrar paciente"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </Layout>
  );
}
