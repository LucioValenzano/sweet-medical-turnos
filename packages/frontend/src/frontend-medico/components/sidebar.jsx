import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";
import "../styles/components/sidebar.css";
import CircleNotificationsIcon from '@mui/icons-material/CircleNotifications';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import DomainIcon from '@mui/icons-material/Domain';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MedicationIcon from '@mui/icons-material/Medication';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import EditDocumentIcon from '@mui/icons-material/EditDocument';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import React from 'react';

export default function Sidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    authService.logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Portal Médico</h2>
      </div>

      <nav aria-label="Navegación del portal médico">
        <NavLink className="sidebar-link" to="/perfil" aria-label="Ir a mi perfil">
          <AccountBoxIcon className="sidebar-link-icon" />
          Mi Perfil
        </NavLink>

        <NavLink className="sidebar-link" to="/especialidades" aria-label="Ir a especialidades">
          <EditDocumentIcon className="sidebar-link-icon" />
          Especialidades
        </NavLink>

        <NavLink className="sidebar-link" to="/practicas" aria-label="Ir a prácticas">
          <MedicationIcon className="sidebar-link-icon" />
          Prácticas
        </NavLink>

        <NavLink className="sidebar-link" to="/disponibilidades" aria-label="Ir a disponibilidades">
          <CalendarMonthIcon className="sidebar-link-icon" />
          Disponibilidades
        </NavLink>

        <NavLink className="sidebar-link" to="/sedes" aria-label="Ir a sedes">
          <DomainIcon className="sidebar-link-icon" />
          Sedes
        </NavLink>

        <NavLink className="sidebar-link" to="/turnos" aria-label="Ir a turnos">
          <MedicalServicesIcon className="sidebar-link-icon" />

          Turnos
        </NavLink>

        <NavLink to="/notificaciones" className="sidebar-link" aria-label="Ir a notificaciones">
          <CircleNotificationsIcon className="sidebar-link-icon" />
          <span>Notificaciones</span>
        </NavLink>

        <div className="sidebar-divider">
        <NavLink to="/roles" className="sidebar-link" aria-label="Cambiar rol">
          <HelpOutlineOutlinedIcon className="sidebar-link-icon" />
          <span>Cambiar rol</span>
        </NavLink>
        </div>
        <button type="button" className="sidebar-link sidebar-link-button" onClick={handleLogout} aria-label="Cerrar sesión" title="Cerrar sesión">
          <LogoutIcon className="sidebar-link-icon" />
          <span>Cerrar sesión</span>
        </button>
      </nav>
    </aside>
  );
}
