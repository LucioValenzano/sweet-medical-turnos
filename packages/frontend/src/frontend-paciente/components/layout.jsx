import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Sidebar from "./sidebar";
import MedicoAppBar from "../../frontend-medico/components/medicoAppBar";
//import "../../frontend-medico/styles/components/layout.css";
import "../styles/components/layout.css";

export default function Layout({ children }) {
  const navigate = useNavigate();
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

  return (
    <Box className="layout-shell">
      <MedicoAppBar
        title="Portal Paciente"
        username="Paciente demo"
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
        onProfileClick={() => navigate("/paciente/perfil")}
      />

      <div className="layout">
        <div className={`sidebar-panel ${sidebarOpen ? "is-open" : ""}`}>
          <Sidebar />
        </div>

        <main className="content" aria-label="Contenido principal del paciente">{children}</main>
      </div>
    </Box>
  );
}
