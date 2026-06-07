import { NavLink } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CircleNotificationsIcon from "@mui/icons-material/CircleNotifications";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import "../../frontend-medico/styles/components/sidebar.css";

export default function PacienteSidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Paciente</h2>
      </div>
      <nav>
        <NavLink className="sidebar-link" to="/paciente/busqueda">
          <SearchIcon />
          Buscar turnos
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/mis-turnos">
          <CalendarMonthIcon />
          Mis turnos
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/notificaciones">
          <CircleNotificationsIcon />
          Notificaciones
        </NavLink>
        <NavLink className="sidebar-link" to="/paciente/perfil">
          <AccountBoxIcon />
          Mi perfil
        </NavLink>
        <div className="sidebar-divider">
          <NavLink className="sidebar-link" to="/">
            <HelpOutlineOutlinedIcon />
            Ayuda
          </NavLink>
        </div>
        <NavLink className="sidebar-link" to="/login">
          <LogoutIcon />
          Cerrar sesión
        </NavLink>
      </nav>
    </aside>
  );
}
