import { NavLink } from "react-router-dom";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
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

      <nav aria-label="Navegación del paciente">
        <NavLink className="sidebar-link" to="/paciente/perfil" aria-label="Ir a datos personales">
          <AccountBoxIcon className="sidebar-link-icon" />
          Datos personales
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/busqueda" aria-label="Ir a buscar turnos">
          <SearchIcon className="sidebar-link-icon" />
          Buscar turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/turnos" aria-label="Ir a mis turnos">
          <EventAvailableIcon className="sidebar-link-icon" />
          Mis turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/paciente/registro-manual" aria-label="Ir a registro manual">
          <PersonAddAlt1Icon className="sidebar-link-icon" />
          Registro manual
        </NavLink>

        <div className="sidebar-divider">
          <NavLink to="/roles" className="sidebar-link" aria-label="Cambiar rol">
            <HelpOutlineOutlinedIcon className="sidebar-link-icon" />
            <span>Cambiar rol</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}
