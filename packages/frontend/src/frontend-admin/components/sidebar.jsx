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

      <nav>
        <NavLink className="sidebar-link" to="/admin/pacientes">
          <PeopleIcon />
          Pacientes
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/medicos">
          <LocalHospitalIcon />
          Médicos
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/turnos">
          <EventAvailableIcon />
          Turnos reservados
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/generar-turnos">
          <AutorenewIcon />
          Generar turnos
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/obras-sociales">
          <HealthAndSafetyIcon />
          Obras sociales
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/planes">
          <AssignmentIcon />
          Planes
        </NavLink>

        <NavLink className="sidebar-link" to="/admin/alta-medico">
          <PersonAddIcon />
          Alta médico
        </NavLink>

        <div className="sidebar-divider">
          <NavLink to="/roles" className="sidebar-link">
            <HelpOutlineOutlinedIcon />
            Cambiar rol
          </NavLink>

          <button type="button" className="sidebar-link" onClick={cerrarSesion}>
            <LogoutIcon />
            Cerrar sesión
          </button>
        </div>
      </nav>
    </aside>
  );
}
