import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PortalLogo from "../../components/PortalLogo";
import { authService } from "../../services/authService";
import { apiRequest } from "../../services/api";
import "../styles/login.css";

function normalizarObraSocial(obra) {
  return {
    id: obra.id ?? obra._id,
    nombre: obra.nombre,
  };
}

function normalizarPlan(plan) {
  return {
    id: plan.id ?? plan._id,
    nombre: plan.nombre,
    obraSocialId: plan.obraSocialId ?? plan.obraSocial?.id ?? plan.obraSocial,
  };
}

export default function RegistroPaciente() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    usuario: "",
    password: "",
    dni: "",
    obraSocialId: "",
    planId: "",
  });
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loadingCobertura, setLoadingCobertura] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarCobertura() {
      try {
        const [obrasResponse, planesResponse] = await Promise.all([
          apiRequest("/obras-sociales"),
          apiRequest("/planes"),
        ]);

        setObrasSociales((obrasResponse?.data ?? obrasResponse ?? []).map(normalizarObraSocial));
        setPlanes((planesResponse?.data ?? planesResponse ?? []).map(normalizarPlan));
      } catch (loadError) {
        setError(loadError.message || "No se pudo cargar la cobertura.");
      } finally {
        setLoadingCobertura(false);
      }
    }

    cargarCobertura();
  }, []);

  const planesDisponibles = useMemo(
    () => planes.filter((plan) => plan.obraSocialId === form.obraSocialId),
    [form.obraSocialId, planes],
  );

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === "dni" ? value.replace(/\D/g, "") : value;

    setError("");
    setForm((actual) => ({
      ...actual,
      [name]: nextValue,
      ...(name === "obraSocialId" ? { planId: "" } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authService.register({
        usuario: form.usuario.trim(),
        password: form.password,
        nombre: form.nombre.trim(),
        dni: form.dni.trim(),
        obraSocialId: form.obraSocialId,
        planId: form.planId,
      });

      authService.setActiveRole("paciente");
      navigate("/paciente/perfil", { replace: true });
    } catch (registerError) {
      setError(registerError.message || "No se pudo completar el registro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <PortalLogo className="portal-auth-logo" />
        <h1>Registro</h1>
        <p>Creá tu cuenta de paciente</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={form.nombre}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="usuario"
            placeholder="Nombre de usuario"
            value={form.usuario}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Contraseña (mínimo 6 caracteres)"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
          <input
            type="text"
            name="dni"
            placeholder="DNI"
            value={form.dni}
            onChange={handleChange}
            inputMode="numeric"
            pattern="\d+"
            title="Solo números"
            required
          />

          {loadingCobertura ? (
            <p>Cargando obras sociales y planes...</p>
          ) : (
            <>
              <select
                name="obraSocialId"
                value={form.obraSocialId}
                onChange={handleChange}
                required
              >
                <option value="">Obra social</option>
                {obrasSociales.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nombre}
                  </option>
                ))}
              </select>

              <select name="planId" value={form.planId} onChange={handleChange} required>
                <option value="">Plan</option>
                {planesDisponibles.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.nombre}
                  </option>
                ))}
              </select>
            </>
          )}

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading || loadingCobertura}>
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>

        <p className="login-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
