import Sidebar from "./sidebar";
import MobileMenu from "./mobileMenu";
import "../styles/layout.css";

export default function Layout({ children }) {
  return (
    <>
      <MobileMenu />

      <div className="layout">

        <div className="sidebar-desktop">
          <Sidebar />
        </div>

        <main className="content">
          {children}
        </main>

      </div>
    </>
  );
}