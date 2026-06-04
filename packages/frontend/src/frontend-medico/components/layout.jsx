import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Sidebar from "./sidebar";
import MedicoAppBar from "./medicoAppBar";
import "../styles/components/layout.css";
import React from 'react';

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

  const username = "Mi Usuario";

  function goToProfile() {
    navigate("/perfil");
  }

  return (
    <Box className="layout-shell">
      <MedicoAppBar
        username={username}
        menuOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
        onProfileClick={goToProfile}
      />

      <div className="layout">
        <div className={`sidebar-panel ${sidebarOpen ? "is-open" : ""}`}>
          <Sidebar />
        </div>

        <main className="content">
          {children}
        </main>
      </div>
    </Box>
  );
}
