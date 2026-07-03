import { NavLink, useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import { authService } from "../../services/authService";
import "../../frontend-medico/styles/components/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();

  function cerrarSesion() {
    authService.logout();
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Admin</h2>
      </div>

      <nav aria-label="Navegación de administración">
        <NavLink className="sidebar-link" to="/admin/pacientes" aria-label="Ir a pacientes">
          <PeopleIcon />
          Pacientes
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/medicos" aria-label="Ir a médicos">
          <LocalHospitalIcon />
          Médicos
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/turnos" aria-label="Ir a turnos reservados">
          <EventAvailableIcon />
          Turnos reservados
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/generar-turnos" aria-label="Ir a generar turnos">
          <AutorenewIcon />
          Generar turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/obras-sociales" aria-label="Ir a obras sociales">
          <HealthAndSafetyIcon />
          Obras sociales
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/planes" aria-label="Ir a planes">
          <AssignmentIcon />
          Planes
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/alta-medico" aria-label="Ir a alta de médico">
          <PersonAddIcon />
          Alta médico
        </NavLink>

        <div className="sidebar-divider">
          <NavLink to="/roles" className="sidebar-link" aria-label="Cambiar rol">
            <HelpOutlineOutlinedIcon />
            Cambiar rol
          </NavLink>

          <button type="button" className="sidebar-link" onClick={cerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión">
            <LogoutIcon />
            Cerrar sesión
          </button>
        </div>
      </nav>
    </aside>
  );
}
