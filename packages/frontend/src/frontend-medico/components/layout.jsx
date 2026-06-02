import Sidebar from "./sidebar";
import MobileMenu from "./mobileMenu";
import "../styles/components/layout.css";

export default function Layout({ children }) {
  return (
    <div className="layout">
      <div className="sidebar-desktop">
        <Sidebar />
      </div>

      <MobileMenu />

      <main className="content">
        {children}
      </main>
    </div>
  );
}