import { NavLink } from "react-router-dom";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SearchIcon from "@mui/icons-material/Search";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import "../../frontend-medico/styles/components/sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Paciente</h2>
      </div>

      <nav>
        <NavLink className="sidebar-link" to="/paciente/perfil">
          <AccountBoxIcon className="sidebar-link-icon" />
          Datos personales
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/busqueda">
          <SearchIcon className="sidebar-link-icon" />
          Buscar turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/turnos">
          <EventAvailableIcon className="sidebar-link-icon" />
          Mis turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/registro-manual">
          <PersonAddAlt1Icon className="sidebar-link-icon" />
          Registro manual
        </NavLink>

        <div className="sidebar-divider">
          <NavLink to="/roles" className="sidebar-link">
            <HelpOutlineOutlinedIcon className="sidebar-link-icon" />
            <span>Cambiar rol</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}
