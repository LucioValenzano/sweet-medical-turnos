import { useEffect, useMemo, useState } from "react";
import Layout from "../components/layoutPaciente";
import Loader from "../components/Loader";
import { pacienteService } from "../services/pacienteService";
import "../styles/pages/paciente.css";

export default function PerfilPaciente() {
  const [paciente, setPaciente] = useState(null);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      setLoading(true);
      const [perfil, cobertura] = await Promise.all([
        pacienteService.obtenerPerfil(),
        pacienteService.obtenerCobertura(),
      ]);

      setPaciente({
        ...perfil,
        obraSocialId:
          cobertura.obrasSociales.find((obraSocial) => obraSocial.nombre === perfil.obraSocial)?.id || "",
        planId: cobertura.planes.find((plan) => plan.nombre === perfil.plan)?.id || "",
      });
      setObrasSociales(cobertura.obrasSociales);
      setPlanes(cobertura.planes);
      setLoading(false);
    }

    cargarDatos();
  }, []);

  const planesDisponibles = useMemo(
    () => planes.filter((plan) => plan.obraSocialId === paciente?.obraSocialId),
    [paciente?.obraSocialId, planes],
  );

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === "dni" ? value.replace(/\D/g, "") : value;
    setFeedback("");
    setPaciente((actual) => ({
      ...actual,
      [name]: nextValue,
      ...(name === "obraSocialId" ? { planId: "" } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    const obraSocial = obrasSociales.find((item) => item.id === paciente.obraSocialId);
    const plan = planes.find((item) => item.id === paciente.planId);

    const actualizado = await pacienteService.actualizarPerfil({
      ...paciente,
      obraSocial: obraSocial?.nombre || "",
      plan: plan?.nombre || "",
    });

    setPaciente(actualizado);
    setFeedback("Datos personales actualizados en modo demostracion.");
    setSaving(false);
  }

  if (loading || !paciente) {
    return (
      <Layout>
        <div className="paciente-page">
          <Loader text="Cargando datos del paciente..." />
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
              Configura la informacion basica y la cobertura usada para buscar turnos.
            </p>
          </div>
        </header>

        {feedback ? (
          <div className="paciente-feedback paciente-feedback--success" role="status">
            {feedback}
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
              <input id="paciente-nombre" name="nombre" value={paciente.nombre} onChange={handleChange} />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-email">Email</label>
              <input id="paciente-email" name="email" value={paciente.email} onChange={handleChange} />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-telefono">Telefono</label>
              <input id="paciente-telefono" name="telefono" value={paciente.telefono} onChange={handleChange} />
            </div>

            <div className="paciente-field">
              <label htmlFor="paciente-obra-social">Obra social</label>
              <select id="paciente-obra-social" name="obraSocialId" value={paciente.obraSocialId} onChange={handleChange}>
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
              <select id="paciente-plan" name="planId" value={paciente.planId} onChange={handleChange}>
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
            <button className="paciente-button paciente-button--primary" type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
