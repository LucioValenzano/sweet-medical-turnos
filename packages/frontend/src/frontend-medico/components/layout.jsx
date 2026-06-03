import { useEffect, useState } from "react";
import Sidebar from "./sidebar";

import MobileMenu from "./mobileMenu";
import "../styles/components/layout.css";

import reactLogo from "../../logo.svg";
import "../styles/layout.css";


export default function Layout({ children }) {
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

  const username = "mi usuario";

  return (
    <div className="layout-shell">
      <header className="layout-topbar">
        <div className="layout-topbar-left">
          <button
            type="button"
            className="layout-menu-button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Abrir menu lateral"
          >
            &#9776;
          </button>
          <img src={reactLogo} alt="React" className="layout-logo" />
          <span className="layout-title">Portal Medico</span>
        </div>

        <div className="layout-user">
          <span className="layout-user-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="layout-user-icon-svg">
              <path
                d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="layout-user-name">{username}</span>
        </div>
      </header>

      <div className="layout">
        <div className={`layout-overlay ${sidebarOpen ? "is-visible" : ""}`}>
          <button
            type="button"
            className="layout-backdrop"
            aria-label="Cerrar menu lateral"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        <div className={`sidebar-panel ${sidebarOpen ? "is-open" : ""}`}>
          <Sidebar />
        </div>

        <main className="content">
          {children}
        </main>
      </div>

    </div>
  );
}
