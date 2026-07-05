import { NavLink, useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { authService } from "../../services/authService";
import "../../frontend-medico/styles/components/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const navTitleId = "admin-sidebar-title";

  function cerrarSesion() {
    authService.logout();
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 id={navTitleId}>Portal Admin</h2>
      </div>

      <nav aria-labelledby={navTitleId}>
        <ul className="sidebar-nav-list">
          <li>
            <NavLink className="sidebar-link" to="/admin/pacientes" aria-label="Ir a pacientes">
              <PeopleIcon aria-hidden="true" focusable="false" />
              <span>Pacientes</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/medicos" aria-label="Ir a médicos">
              <LocalHospitalIcon aria-hidden="true" focusable="false" />
              <span>Médicos</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/turnos" aria-label="Ir a turnos reservados">
              <EventAvailableIcon aria-hidden="true" focusable="false" />
              <span>Turnos reservados</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/generar-turnos" aria-label="Ir a generar turnos">
              <AutorenewIcon aria-hidden="true" focusable="false" />
              <span>Generar turnos</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/obras-sociales" aria-label="Ir a obras sociales">
              <HealthAndSafetyIcon aria-hidden="true" focusable="false" />
              <span>Obras sociales</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/planes" aria-label="Ir a planes">
              <AssignmentIcon aria-hidden="true" focusable="false" />
              <span>Planes</span>
            </NavLink>
          </li>

          <li>
            <NavLink className="sidebar-link" to="/admin/alta-medico" aria-label="Ir a alta de médico">
              <PersonAddIcon aria-hidden="true" focusable="false" />
              <span>Alta médico</span>
            </NavLink>
          </li>

          <li className="sidebar-link-group">
            <button
              type="button"
              className="sidebar-link sidebar-link-button"
              onClick={cerrarSesion}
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
