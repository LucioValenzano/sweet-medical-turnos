import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PortalLogo from "../../components/PortalLogo";
import { authService } from "../../services/authService";
import "../styles/login.css";

export default function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await authService.login(usuario, password);
      navigate(authService.getDefaultRoute(), { replace: true });
    } catch (loginError) {
      setError(loginError.message || "Usuario o contraseña incorrectos");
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
        <h1>Iniciar sesión</h1>
        <p>Ingresá con tu usuario y contraseña</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Usuario"
            value={usuario}
            onChange={(event) => setUsuario(event.target.value)}
            required
            autoComplete="username"
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="login-footer">
          ¿No tenés cuenta? <Link to="/register">Registrate</Link>
        </p>
      </div>
    </div>
  );
}
