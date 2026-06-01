import { NavLink } from "react-router-dom";
import "../styles/mobileMenu.css";

export default function MobileMenu() {
  return (
    <>
      <nav className="navbar navbar-dark bg-primary d-md-none">

        <div className="container-fluid">

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#menuMedico"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <span className="navbar-brand">
            Portal Médico
          </span>

        </div>

      </nav>

      <div
        className="offcanvas offcanvas-start"
        id="menuMedico"
      >
        <div className="offcanvas-header">
          <h5>Portal Médico</h5>
        </div>

        <div className="offcanvas-body">

          <NavLink to="/perfil">Mi Perfil</NavLink>
          
          <NavLink to="/especialidades">
            Especialidades
          </NavLink>
          
          <NavLink to="/practicas">
            Prácticas
          </NavLink>
          
          <NavLink to="/disponibilidades">
            Disponibilidades
          </NavLink>
          
          <NavLink to="/sedes">
            Sedes
          </NavLink>
          
          <NavLink to="/turnos">
            Turnos
          </NavLink>

          <NavLink to="/notificaciones">
            Notificaciones
          </NavLink>

        </div>
      </div>
    </>
  );
}
