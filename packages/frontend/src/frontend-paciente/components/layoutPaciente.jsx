import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import PacienteAppBar from "./pacienteAppBar";
import PacienteSidebar from "./pacienteSideBar";
import { pacienteService } from "../services/pacienteService";
import { notificacionService } from "../../services/notificacionService";
import "../styles/components/layout.css";

export default function PacienteLayout({ children }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [notificacionesSinLeer, setNotificacionesSinLeer] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => (typeof window !== "undefined" ? window.innerWidth > 768 : true)
  );

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth > 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let active = true;
    const cargar = async () => {
      try {
        const [data, sinLeer] = await Promise.all([
          pacienteService.obtener(),
          notificacionService.contarSinLeer().catch(() => 0),
        ]);
        if (active) {
          setUsername(data.nombre || data.usuario || "");
          setNotificacionesSinLeer(sinLeer);
        }
      } catch {
        if (active) {
          setUsername("");
          setNotificacionesSinLeer(0);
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

  return (
    <Box className="portal-layout-shell">
      <PacienteAppBar
        username={username}
        notificacionesSinLeer={notificacionesSinLeer}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((o) => !o)}
        onProfileClick={() => navigate("/paciente/perfil")}
      />

      <div className="portal-layout">
        <div className={`portal-sidebar-panel ${sidebarOpen ? "is-open" : ""}`}>
          <PacienteSidebar />
        </div>

        <div
          className={`portal-layout-overlay ${sidebarOpen ? "is-visible" : ""}`}
          aria-hidden={!sidebarOpen}
        >
          <button
            type="button"
            className="portal-layout-backdrop"
            aria-label="Cerrar menú lateral"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        <main className="portal-content">{children}</main>
      </div>
    </Box>
  );
}
