import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Sidebar from "./sidebar";
import MedicoAppBar from "./medicoAppBar";
import { perfilService } from "../services/perfilService";
import { notificacionService } from "../../services/notificacionService";

export default function Layout({ children }) {
  const navigate = useNavigate();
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
    let active = true;

    const cargarUsuario = async () => {
      try {
        const [data, sinLeer] = await Promise.all([
          perfilService.obtener(),
          notificacionService.contarSinLeer().catch(() => 0),
        ]);
        if (active) {
          setUsername(data.usuario || "");
          setNotificacionesSinLeer(sinLeer);
        }
      } catch {
        if (active) {
          setUsername("");
          setNotificacionesSinLeer(0);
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

  function goToProfile() {
    navigate("/perfil");
  }

  return (
    <Box className="portal-layout-shell">
      <MedicoAppBar
        username={username}
        notificacionesSinLeer={notificacionesSinLeer}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
        onProfileClick={goToProfile}
      />

      <div className="portal-layout">
        <div className={`portal-sidebar-panel ${sidebarOpen ? "is-open" : ""}`}>
          <Sidebar />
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
