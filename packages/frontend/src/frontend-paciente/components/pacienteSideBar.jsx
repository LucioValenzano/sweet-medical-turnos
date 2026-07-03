import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CircleNotificationsIcon from "@mui/icons-material/CircleNotifications";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import "../../frontend-medico/styles/components/sidebar.css";

export default function PacienteSidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    authService.logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Paciente</h2>
      </div>
      <nav aria-label="Navegación del paciente">
        <NavLink className="sidebar-link" to="/paciente/busqueda" aria-label="Ir a buscar turnos">
          <SearchIcon />
          Buscar turnos
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/mis-turnos" aria-label="Ir a mis turnos">
          <CalendarMonthIcon />
          Mis turnos
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/notificaciones" aria-label="Ir a notificaciones">
          <CircleNotificationsIcon />
          Notificaciones
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/perfil" aria-label="Ir a mi perfil">
          <AccountBoxIcon />
          Mi perfil
        </NavLink>
        <div className="sidebar-divider">
          <NavLink className="sidebar-link" to="/" aria-label="Ir a ayuda">
            <HelpOutlineOutlinedIcon />
            Ayuda
          </NavLink>
        </div>
        <button type="button" className="sidebar-link sidebar-link-button" onClick={handleLogout} aria-label="Cerrar sesión" title="Cerrar sesión">
          <LogoutIcon />
          Cerrar sesión
        </button>
      </nav>
    </aside>
  );
}
