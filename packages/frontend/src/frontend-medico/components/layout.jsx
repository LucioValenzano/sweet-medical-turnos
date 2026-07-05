import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Sidebar from "./sidebar";
import MedicoAppBar from "./medicoAppBar";
import { perfilService } from "../services/perfilService";
import { notificacionesService } from "../services/notificacionesService";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const sidebarPanelRef = useRef(null);
  const [username, setUsername] = useState("");
  const [notificacionesSinLeer, setNotificacionesSinLeer] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    return window.innerWidth > 768;
  });

  useEffect(() => {
    function handleResize() {
      setSidebarOpen(window.innerWidth > 768);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!sidebarOpen || typeof window === "undefined" || window.innerWidth > 768) {
      return;
    }

    const primerElemento = sidebarPanelRef.current?.querySelector(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );

    primerElemento?.focus();
  }, [sidebarOpen]);

  useEffect(() => {
    let active = true;

    const cargarUsuario = async () => {
      try {
        const data = await perfilService.obtener();
        if (active) {
          setUsername(data.usuario || "");
        }
      } catch {
        if (active) {
          setUsername("");
        }
      }
    };

    const handlePerfilActualizado = () => {
      cargarUsuario();
    };

    cargarUsuario();
    window.addEventListener("perfil-actualizado", handlePerfilActualizado);

    return () => {
      active = false;
      window.removeEventListener("perfil-actualizado", handlePerfilActualizado);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const cargarNotificaciones = async () => {
      try {
        const cantidad = await notificacionesService.contarSinLeer();
        if (active) {
          setNotificacionesSinLeer(cantidad);
        }
      } catch {
        if (active) {
          setNotificacionesSinLeer(0);
        }
      }
    };

    cargarNotificaciones();
    window.addEventListener("notificaciones-actualizadas", cargarNotificaciones);

    return () => {
      active = false;
      window.removeEventListener("notificaciones-actualizadas", cargarNotificaciones);
    };
  }, []);

  function goToProfile() {
    navigate("/perfil");
  }

  return (
    <Box className="portal-layout-shell">
      <MedicoAppBar
        username={username}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
        onProfileClick={goToProfile}
        notificacionesSinLeer={notificacionesSinLeer}
      />

      <div className="portal-layout">
        <div
          ref={sidebarPanelRef}
          className={`portal-sidebar-panel ${sidebarOpen ? "is-open" : ""}`}
        >
          <Sidebar />
        </div>

        <div
          className={`portal-layout-overlay ${sidebarOpen ? "is-visible" : ""}`}
          aria-hidden={!sidebarOpen}
        >
          <button
            type="button"
            className="portal-layout-backdrop"
            aria-label="Cerrar menu lateral"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        <main className="portal-content" aria-label="Contenido principal médico">{children}</main>
      </div>
    </Box>
  );
}
