import { Link } from "react-router-dom";
import PortalLogo from "../../components/PortalLogo";
import "../styles/login.css";

export default function RegistroPaciente() {
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <PortalLogo className="portal-auth-logo" />
        <h1>Registro</h1>
        <p>Creá tu cuenta de paciente</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input type="text" name="nombre" placeholder="Nombre" required />
          <input type="text" name="apellido" placeholder="Apellido" required />
          <input type="text" name="usuario" placeholder="Nombre de usuario" required />
          <input type="password" name="password" placeholder="Contraseña" required />
          <input
            type="text"
            name="dni"
            placeholder="DNI"
            required
            inputMode="numeric"
            pattern="\d+"
            title="Solo números"
            onChange={(event) => {
              event.target.value = event.target.value.replace(/\D/g, "");
            }}
          />

          <button type="submit">Registrarse</button>
        </form>

        <p className="login-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
