import { NavLink, useNavigate } from "react-router-dom";
import "../styles/mobileMenu.css";

export default function MobileMenu() {
  const navigate = useNavigate();

  function cerrarSesion() {
    sessionStorage.removeItem("adminSession");
    navigate("/login");
  }

  return (
    <>
      <nav className="navbar navbar-dark bg-primary d-md-none">
        <div className="container-fluid">
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#menuAdmin"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <span className="navbar-brand">Portal Admin</span>
        </div>
      </nav>

      <div className="offcanvas offcanvas-start" id="menuAdmin">
        <div className="offcanvas-header">
          <h5>Portal Admin</h5>
        </div>

        <div className="offcanvas-body">
          <NavLink to="/admin/alta-medico">Alta médico</NavLink>
          <button type="button" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </>
  );
}
