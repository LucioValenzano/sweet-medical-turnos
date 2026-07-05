import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import PacienteAppBar from "./pacienteAppBar";
import PacienteSidebar from "./pacienteSideBar";
import { pacienteService } from "../services/pacienteService";
import { notificacionesService } from "../services/notificacionesService";
import "../styles/components/layout.css";

export default function PacienteLayout({ children }) {
  const navigate = useNavigate();
  const sidebarPanelRef = useRef(null);
  const [username, setUsername] = useState("");
  const [notificacionesSinLeer, setNotificacionesSinLeer] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => (typeof window !== "undefined" ? window.innerWidth > 768 : true),
  );

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth > 768);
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
    const cargar = async () => {
      try {
        const data = await pacienteService.obtener();
        if (active) {
          setUsername(data.nombre || data.usuario || "");
        }
      } catch {
        if (active) {
          setUsername("");
        }
      }
    };

    cargar();
    const onPerfilActualizado = () => cargar();
    window.addEventListener("perfil-paciente-actualizado", onPerfilActualizado);
    return () => {
      active = false;
      window.removeEventListener("perfil-paciente-actualizado", onPerfilActualizado);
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

  return (
    <Box className="portal-layout-shell">
      <PacienteAppBar
        username={username}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((o) => !o)}
        onProfileClick={() => navigate("/paciente/perfil")}
        notificacionesSinLeer={notificacionesSinLeer}
      />

      <div className="portal-layout">
        <div
          ref={sidebarPanelRef}
          className={`portal-sidebar-panel ${sidebarOpen ? "is-open" : ""}`}
        >
          <PacienteSidebar />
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

        <main className="portal-content" aria-label="Contenido principal del paciente">{children}</main>
      </div>
    </Box>
  );
}
