import { NavLink } from "react-router-dom";
import "../styles/sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">

      <h2>Portal Médico</h2>

      <nav>

        <NavLink to="/perfil">Mi Perfil</NavLink>

        <NavLink to="/especialidades">
          Especialidades
        </NavLink>

        <NavLink to="/practicas">
          Prácticas
        </NavLink>

        <NavLink to="/disponibilidades">
          Disponibilidades
        </NavLink>

        <NavLink to="/sedes">
          Sedes
        </NavLink>

        <NavLink to="/turnos">
          Turnos
        </NavLink>

        <NavLink to="/notificaciones">
          Notificaciones
        </NavLink>

      </nav>

    </aside>
  );
}
