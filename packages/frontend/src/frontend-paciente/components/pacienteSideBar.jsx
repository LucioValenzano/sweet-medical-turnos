import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CircleNotificationsIcon from "@mui/icons-material/CircleNotifications";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import LogoutIcon from "@mui/icons-material/Logout";
import "../../frontend-medico/styles/components/sidebar.css";

export default function PacienteSidebar() {
  const navigate = useNavigate();
  const navTitleId = "paciente-sidebar-title";

  function handleLogout() {
    authService.logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 id={navTitleId}>Portal Paciente</h2>
      </div>
      <nav aria-labelledby={navTitleId}>
        <ul className="sidebar-nav-list">
          <li>
            <NavLink className="sidebar-link" to="/paciente/busqueda" aria-label="Ir a buscar turnos">
              <SearchIcon aria-hidden="true" focusable="false" />
              <span>Buscar turnos</span>
            </NavLink>
          </li>
          <li>
            <NavLink className="sidebar-link" to="/paciente/mis-turnos" aria-label="Ir a mis turnos">
              <CalendarMonthIcon aria-hidden="true" focusable="false" />
              <span>Mis turnos</span>
            </NavLink>
          </li>
          <li>
            <NavLink className="sidebar-link" to="/paciente/notificaciones" aria-label="Ir a notificaciones">
              <CircleNotificationsIcon aria-hidden="true" focusable="false" />
              <span>Notificaciones</span>
            </NavLink>
          </li>
          <li>
            <NavLink className="sidebar-link" to="/paciente/perfil" aria-label="Ir a mi perfil">
              <AccountBoxIcon aria-hidden="true" focusable="false" />
              <span>Mi perfil</span>
            </NavLink>
          </li>
          <li className="sidebar-link-group">
            <button
              type="button"
              className="sidebar-link sidebar-link-button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogoutIcon aria-hidden="true" focusable="false" />
              <span>Cerrar sesión</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
