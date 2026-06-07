import { NavLink, useNavigate } from "react-router-dom";
import "../styles/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();

  function cerrarSesion() {
    sessionStorage.removeItem("adminSession");
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <h2>Portal Admin</h2>

      <nav>
        <NavLink to="/admin/alta-medico">Alta médico</NavLink>
        <NavLink to="/paciente/registro-manual">Registro paciente</NavLink>
        <NavLink to="/roles">Cambiar rol</NavLink>
      </nav>

      <button type="button" className="sidebar-logout" onClick={cerrarSesion}>
        Cerrar sesión
      </button>
    </aside>
  );
}
