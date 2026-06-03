import { useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/components/mobileMenu.css";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      <header className="mobile-menu-header">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir menú"
        >
          ☰
        </button>

        <h2>Portal Médico</h2>
      </header>

      {isOpen && (
        <div
          className="mobile-menu-overlay"
          onClick={closeMenu}
        />
      )}

      <aside
        className={`mobile-menu-drawer ${isOpen ? "open" : ""}`}
      >
        <div className="mobile-menu-top">
          <h3>Portal Médico</h3>

          <button
            type="button"
            className="mobile-menu-close"
            onClick={closeMenu}
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>

        <nav className="mobile-menu-nav">
          <NavLink className="mobile-menu-link" to="/perfil" onClick={closeMenu}>
            Mi Perfil
          </NavLink>

          <NavLink className="mobile-menu-link" to="/especialidades" onClick={closeMenu}>
            Especialidades
          </NavLink>

          <NavLink className="mobile-menu-link" to="/practicas" onClick={closeMenu}>
            Prácticas
          </NavLink>

          <NavLink className="mobile-menu-link" to="/disponibilidades" onClick={closeMenu}>
            Disponibilidades
          </NavLink>

          <NavLink className="mobile-menu-link" to="/sedes" onClick={closeMenu}>
            Sedes
          </NavLink>

          <NavLink className="mobile-menu-link" to="/turnos" onClick={closeMenu}>
            Turnos
          </NavLink>
<<<<<<< HEAD
        </nav>
      </aside>
=======

          <NavLink to="/notificaciones">
            Notificaciones
          </NavLink>

        </div>
      </div>
>>>>>>> origin/frontend/notifications
    </>
  );
}
