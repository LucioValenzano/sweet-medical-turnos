import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import AccountCircle from "@mui/icons-material/AccountCircle";
import Sidebar from "./sidebar";
import PortalAppBar from "../../components/PortalAppBar";
import RoleSwitcherDropdown from "../../components/RoleSwitcherDropdown";
import { authService } from "../../services/authService";
import "../styles/layout.css";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const sidebarPanelRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    return window.innerWidth > 768;
  });

  const username = authService.getUsuario()?.nombreUsuario ?? "Admin";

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

  const desktopActions = (
    <>
      <RoleSwitcherDropdown />
      <IconButton
        size="large"
        edge="end"
        aria-label="Cuenta del administrador"
        className="portal-topbar-icon-button"
        onClick={() => navigate("/admin/pacientes")}
      >
        <AccountCircle />
      </IconButton>
    </>
  );

  return (
    <Box className="portal-layout-shell">
      <PortalAppBar
        username={username}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
        desktopActions={desktopActions}
        onProfileClick={() => navigate("/admin/alta-medico")}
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
            aria-label="Cerrar menú lateral"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        <main className="portal-content" aria-label="Contenido principal de administración">{children}</main>
      </div>
    </Box>
  );
}
