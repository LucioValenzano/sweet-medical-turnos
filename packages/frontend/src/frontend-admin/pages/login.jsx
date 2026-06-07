import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import reactLogo from "../../logo.svg";
import "../styles/login.css";

const ADMIN_USUARIO = "admin";
const ADMIN_PASSWORD = "admin123";

export default function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (usuario === ADMIN_USUARIO && password === ADMIN_PASSWORD) {
      sessionStorage.setItem("adminSession", "true");
      navigate("/admin/alta-medico");
      return;
    }

    setError("Usuario o contraseña incorrectos");
  }

  function handleDemoAdmin() {
    sessionStorage.setItem("adminSession", "true");
    navigate("/admin/alta-medico");
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <img src={reactLogo} alt="React" className="login-logo" />
        <h1>Iniciar sesión</h1>
        <p>Ingresá con tu usuario y contraseña</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Usuario"
            value={usuario}
            onChange={(event) => setUsuario(event.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit">Ingresar</button>
          <button type="button" onClick={handleDemoAdmin}>
            Ingresar como admin demo
          </button>
        </form>

        <p className="login-footer">
          ¿No tenés cuenta? <Link to="/register">Registrate</Link>
        </p>
      </div>
    </div>
  );
}
