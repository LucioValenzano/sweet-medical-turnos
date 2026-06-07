import { NavLink, useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import "../../frontend-medico/styles/components/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();

  function cerrarSesion() {
    sessionStorage.removeItem("adminSession");
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Admin</h2>
      </div>

      <nav>
        <NavLink to="/admin/alta-medico">Alta médico</NavLink>
        <NavLink to="/paciente/registro-manual">Registro paciente</NavLink>
        <NavLink to="/roles">Cambiar rol</NavLink>
      

        <div className="sidebar-divider">
          <button type="button" className="sidebar-link" onClick={cerrarSesion}>
            <LogoutIcon />
            Cerrar sesión
          </button>
        </div>
      </nav>
    </aside>
  );
}
