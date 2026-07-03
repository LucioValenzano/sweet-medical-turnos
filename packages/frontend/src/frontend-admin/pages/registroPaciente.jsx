import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PortalLogo from "../../components/PortalLogo";
import { authService } from "../../services/authService";
import "../styles/login.css";

export default function RegistroPaciente() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    usuario: "",
    password: "",
    dni: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === "dni" ? value.replace(/\D/g, "") : value;

    setError("");
    setForm((actual) => ({
      ...actual,
      [name]: nextValue,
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
      });

      authService.setActiveRole("paciente");
      navigate("/paciente/perfil", {
        replace: true,
        state: { configurarCobertura: true },
      });
    } catch (registerError) {
      setError(registerError.message || "No se pudo completar el registro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <Link to="/" className="login-home-link">
          ← Volver al inicio
        </Link>

        <PortalLogo className="portal-auth-logo" />
        <h1>Registro</h1>
        <p>Creá tu cuenta de paciente</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="registro-nombre">Nombre completo</label>
          <input
            id="registro-nombre"
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={form.nombre}
            onChange={handleChange}
            required
            aria-describedby={error ? "registro-error" : undefined}
          />

          <label htmlFor="registro-usuario">Nombre de usuario</label>
          <input
            id="registro-usuario"
            type="text"
            name="usuario"
            placeholder="Nombre de usuario"
            value={form.usuario}
            onChange={handleChange}
            required
            aria-describedby={error ? "registro-error" : undefined}
          />

          <label htmlFor="registro-password">Contraseña</label>
          <input
            id="registro-password"
            type="password"
            name="password"
            placeholder="Contraseña (mínimo 6 caracteres)"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
            aria-describedby={error ? "registro-error" : undefined}
          />

          <label htmlFor="registro-dni">DNI</label>
          <input
            id="registro-dni"
            type="text"
            name="dni"
            placeholder="DNI"
            value={form.dni}
            onChange={handleChange}
            inputMode="numeric"
            pattern="\d+"
            title="Solo números"
            required
            aria-describedby={error ? "registro-error" : undefined}
          />

          {error && (
            <p id="registro-error" className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} aria-busy={loading} aria-label="Registrarse como paciente">
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>

        <p className="login-footer">
          ¿Ya tenés cuenta? <Link to="/login" aria-label="Ir a iniciar sesión">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
