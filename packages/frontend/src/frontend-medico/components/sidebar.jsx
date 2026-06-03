import { NavLink } from "react-router-dom";
import "../styles/components/sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>Portal Médico</h2>

      <nav>
        <NavLink className="sidebar-link" to="/perfil">
          Mi Perfil
        </NavLink>

        <NavLink className="sidebar-link" to="/especialidades">
          Especialidades
        </NavLink>

        <NavLink className="sidebar-link" to="/practicas">
          Prácticas
        </NavLink>

        <NavLink className="sidebar-link" to="/disponibilidades">
          Disponibilidades
        </NavLink>

        <NavLink className="sidebar-link" to="/sedes">
          Sedes
        </NavLink>

        <NavLink className="sidebar-link" to="/turnos">
          Turnos
        </NavLink>
<<<<<<< HEAD
=======

        <NavLink to="/notificaciones">
          Notificaciones
        </NavLink>

>>>>>>> origin/frontend/notifications
      </nav>
    </aside>
  );
}
